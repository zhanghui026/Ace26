#!/usr/bin/env node

// clip_tweet.js — Extract and save an X/Twitter tweet as a Clipping
// Shared module used by both manual clipping and bookmarks sync.
//
// Usage:
//   node clip_tweet.js <targetId> <tweetUrl>              # outputs JSON to stdout
//   node clip_tweet.js <targetId> <tweetUrl> --save       # also writes Clipping .md
//
// As module:
//   const { clipTweet, renderClipping, writeClipping } = require("./clip_tweet.js");

const { execFileSync } = require("node:child_process");
const { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const CDP_PATH = path.resolve(os.homedir(), ".agents/skills/chrome-cdp/scripts/cdp.mjs");
const DEFAULT_ROOT = "/Users/zhanghui/2026";
const CLIPPINGS_DIR = path.join(DEFAULT_ROOT, "Clippings");

// ---------------------------------------------------------------------------
// CDP helpers
// ---------------------------------------------------------------------------

function cdp(...args) {
  return execFileSync("node", [CDP_PATH, ...args], {
    encoding: "utf8",
    timeout: 30000,
  }).trim();
}

function cdpEval(target, expr) {
  return cdp("eval", target, expr);
}

function cdpNav(target, url) {
  return cdp("nav", target, url);
}

function sleep(ms) {
  execFileSync("sleep", [String(ms / 1000)]);
}

function resolveTcoUrl(tcoUrl) {
  try {
    return execFileSync("curl", ["-sI", "-o", "/dev/null", "-w", "%{redirect_url}", tcoUrl], {
      encoding: "utf8",
      timeout: 10000,
    }).trim() || tcoUrl;
  } catch {
    return tcoUrl;
  }
}

// ---------------------------------------------------------------------------
// Core extraction: clipTweet(targetId, tweetUrl) → structured data
// ---------------------------------------------------------------------------

function clipTweet(targetId, tweetUrl) {
  // Ensure we're on the tweet page
  const currentUrl = cdpEval(targetId, "window.location.href");
  if (!currentUrl.includes(statusIdFromUrl(tweetUrl))) {
    cdpNav(targetId, tweetUrl);
    sleep(3000);
  }

  // Wait for article to appear (retry up to 3 times)
  for (let retry = 0; retry < 3; retry++) {
    const hasArticle = cdpEval(targetId, "!!document.querySelector('article')");
    if (hasArticle === "true") break;
    sleep(2000);
  }

  // 1. Extract structured data from the first article (root tweet)
  const rootDataRaw = cdpEval(targetId, `(() => {
    const richText = el => {
      let out = '';
      for (const node of el.childNodes) {
        if (node.nodeType === 3) out += node.textContent;
        else if (node.nodeName === 'IMG' && node.alt) out += node.alt;
        else if (node.nodeName === 'BR') out += '\\n';
        else if (node.childNodes.length) out += richText(node);
      }
      return out;
    };
    const articles = document.querySelectorAll('article');
    if (!articles.length) return JSON.stringify(null);
    const root = articles[0];
    const userName = root.querySelector('[data-testid="User-Name"]');
    const nameLines = (userName?.innerText || '').split('\\n').map(s => s.trim()).filter(Boolean);
    const name = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
    const handle = nameLines.find(s => s.startsWith('@')) || '';
    const textEls = root.querySelectorAll('[data-testid="tweetText"]');
    const text = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
    const timeEl = root.querySelector('time');
    const datetime = timeEl?.getAttribute('datetime') || '';
    const timeText = timeEl?.textContent || '';

    // Engagement from group aria
    const group = root.querySelector('[role="group"]');
    const groupAria = group?.getAttribute('aria-label') || '';

    // Parse engagement
    const parseNum = (pattern) => {
      const m = groupAria.match(pattern);
      return m ? m[1] : '0';
    };
    const engagement = {
      replies: parseNum(/(\\d+)\\s*回复/),
      retweets: parseNum(/(\\d+)\\s*次转帖/),
      likes: parseNum(/(\\d+)\\s*喜欢/),
      bookmarks: parseNum(/(\\d+)\\s*书签/),
      views: parseNum(/(\\d+)\\s*次观看/)
    };

    return JSON.stringify({ name, handle, text, datetime, timeText, engagement });
  })()`);

  const rootData = JSON.parse(rootDataRaw);
  if (!rootData) {
    return { error: "No article found on page", url: tweetUrl };
  }

  // 2. Extract images from root tweet only (not thread replies)
  let images = [];
  try {
    const raw = cdpEval(targetId, `(() => {
      const root = document.querySelectorAll('article')[0];
      if (!root) return '[]';
      // Get tweet text container and media container within root article only
      const tweetPhoto = root.querySelector('[data-testid="tweetPhoto"]');
      const cardWrapper = root.querySelector('[data-testid="card.wrapper"]');
      const containers = [tweetPhoto, cardWrapper].filter(Boolean);
      if (!containers.length) return '[]';
      const imgs = [];
      for (const c of containers) {
        for (const i of c.querySelectorAll('img')) {
          if (i.src.includes('_x96') || i.src.includes('emoji') || i.src.includes('hashflag')) continue;
          if (i.src.includes('pbs.twimg.com/media') || i.src.includes('pbs.twimg.com/tweet_video_thumb'))
            imgs.push({ src: i.src, alt: i.alt || '' });
        }
      }
      return JSON.stringify(imgs);
    })()`);
    images = JSON.parse(raw).map(img => ({
      ...img,
      src: img.src.replace("name=medium", "name=large").replace("name=small", "name=large"),
    }));
  } catch { /* ignore */ }

  // 3. Extract video posters from root tweet only
  let videos = [];
  try {
    const raw = cdpEval(targetId, `(() => {
      const root = document.querySelectorAll('article')[0];
      if (!root) return '[]';
      const player = root.querySelector('[data-testid="videoPlayer"]');
      if (!player) return '[]';
      return JSON.stringify([...player.querySelectorAll('video')].map(v => ({poster: v.poster || ''})).filter(v => v.poster));
    })()`);
    videos = JSON.parse(raw);
  } catch { /* ignore */ }

  // 4. Extract and resolve t.co links
  const resolvedLinks = {};
  let tcoLinks = [];
  try {
    const raw = cdpEval(targetId, `JSON.stringify([...document.querySelectorAll('article:first-of-type a[href*="t.co"]')].map(a => ({displayed: a.textContent.trim(), href: a.href})))`);
    tcoLinks = JSON.parse(raw);
    for (const link of tcoLinks) {
      if (!resolvedLinks[link.href]) {
        resolvedLinks[link.href] = resolveTcoUrl(link.href);
      }
    }
  } catch { /* ignore */ }

  // Replace both t.co URLs and truncated display text in the body
  let text = rootData.text;
  for (const [tco, real] of Object.entries(resolvedLinks)) {
    if (real && real !== tco) {
      text = text.replace(new RegExp(tco.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), real);
    }
  }
  // Also replace truncated display text (e.g. "github.com/unslothai/unsl…" → real URL)
  for (const link of tcoLinks) {
    const real = resolvedLinks[link.href];
    if (real && link.displayed && link.displayed.includes("…")) {
      text = text.replace(link.displayed, real);
    }
  }

  // 5. Extract quoted tweet info
  let quotedTweet = null;
  try {
    const hasQuoted = cdpEval(targetId, `!!document.querySelector('article:first-of-type div[role="link"][tabindex="0"]')`);
    if (hasQuoted === "true") {
      // Get quoted tweet text
      const qtRaw = cdpEval(targetId, `(() => {
        const richText = el => {
          let out = '';
          for (const node of el.childNodes) {
            if (node.nodeType === 3) out += node.textContent;
            else if (node.nodeName === 'IMG' && node.alt) out += node.alt;
            else if (node.nodeName === 'BR') out += '\\n';
            else if (node.childNodes.length) out += richText(node);
          }
          return out;
        };
        const qt = document.querySelector('article:first-of-type div[role="link"][tabindex="0"]');
        if (!qt) return JSON.stringify(null);
        const nameEl = qt.querySelector('[data-testid="User-Name"]');
        const nameLines = (nameEl?.innerText || '').split('\\n').map(s => s.trim()).filter(Boolean);
        const name = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
        const handle = nameLines.find(s => s.startsWith('@')) || '';
        const textEls = qt.querySelectorAll('[data-testid="tweetText"]');
        const text = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
        const timeEl = qt.querySelector('time');
        const datetime = timeEl?.getAttribute('datetime') || '';
        return JSON.stringify({ name, handle, text, datetime });
      })()`);
      const qtData = JSON.parse(qtRaw);
      if (qtData && (qtData.text || qtData.name)) {
        // Click to get quoted tweet URL
        cdpEval(targetId, `(() => { const el = document.querySelector('article:first-of-type div[role="link"][tabindex="0"]'); if(el) { el.click(); return "ok"; } return "miss"; })()`);
        sleep(2000);
        const qtUrl = cdpEval(targetId, "window.location.href");
        // Navigate back
        cdpNav(targetId, tweetUrl);
        sleep(2000);

        // Extract quoted tweet video poster if any
        let qtVideoPoster = "";
        try {
          const vRaw = cdpEval(targetId, `JSON.stringify([...document.querySelectorAll('article:first-of-type div[role="link"][tabindex="0"] video')].map(v => v.poster).filter(Boolean))`);
          const vPosters = JSON.parse(vRaw);
          if (vPosters.length > 0) qtVideoPoster = vPosters[0];
        } catch { /* ignore */ }

        quotedTweet = {
          name: qtData.name,
          handle: qtData.handle,
          text: qtData.text,
          datetime: qtData.datetime,
          url: qtUrl.includes("/status/") ? qtUrl : "",
          videoPoster: qtVideoPoster,
        };
      }
    }
  } catch { /* ignore */ }

  // 6. Extract thread (same-author replies)
  let thread = [];
  try {
    const threadRaw = cdpEval(targetId, `(() => {
      const richText = el => {
        let out = '';
        for (const node of el.childNodes) {
          if (node.nodeType === 3) out += node.textContent;
          else if (node.nodeName === 'IMG' && node.alt) out += node.alt;
          else if (node.nodeName === 'BR') out += '\\n';
          else if (node.childNodes.length) out += richText(node);
        }
        return out;
      };
      const targetHandle = ${JSON.stringify(rootData.handle)};
      const rootStatusId = ${JSON.stringify(statusIdFromUrl(tweetUrl))};
      const out = [];
      const articles = document.querySelectorAll('article');
      for (let i = 1; i < articles.length; i++) {
        const article = articles[i];
        const header = article.querySelector('[data-testid="User-Name"]')?.innerText || '';
        if (!targetHandle || !header.includes(targetHandle)) continue;
        const textEls = article.querySelectorAll('[data-testid="tweetText"]');
        const text = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
        if (!text) continue;
        const timeEl = article.querySelector('time');
        const statusA = Array.from(article.querySelectorAll('a[href*="/status/"]')).find(x => /\\/status\\/\\d+$/.test(x.href));
        const sid = (statusA?.href || '').match(/status\\/(\\d+)/)?.[1] || '';
        if (sid === rootStatusId) continue;
        // Extract images in this thread reply
        const imgs = [...article.querySelectorAll('img')].filter(i =>
          !i.src.includes('_x96') && !i.src.includes('emoji') &&
          (i.src.includes('pbs.twimg.com/media') || i.src.includes('pbs.twimg.com/tweet_video_thumb'))
        ).map(i => ({ src: i.src, alt: i.alt || '' }));
        out.push({
          text,
          datetime: timeEl?.getAttribute('datetime') || '',
          timeText: timeEl?.textContent || '',
          url: statusA?.href || '',
          images: imgs
        });
      }
      return JSON.stringify(out);
    })()`);
    thread = JSON.parse(threadRaw).slice(0, 8);
    // Upgrade image quality
    for (const item of thread) {
      if (item.images) {
        item.images = item.images.map(img => ({
          ...img,
          src: img.src.replace("name=medium", "name=large").replace("name=small", "name=large"),
        }));
      }
    }
  } catch { /* ignore */ }

  // 7. Extract selected comments (non-author replies, top 3)
  let comments = [];
  try {
    const commentsRaw = cdpEval(targetId, `(() => {
      const richText = el => {
        let out = '';
        for (const node of el.childNodes) {
          if (node.nodeType === 3) out += node.textContent;
          else if (node.nodeName === 'IMG' && node.alt) out += node.alt;
          else if (node.nodeName === 'BR') out += '\\n';
          else if (node.childNodes.length) out += richText(node);
        }
        return out;
      };
      const targetHandle = ${JSON.stringify(rootData.handle)};
      const out = [];
      const articles = document.querySelectorAll('article');
      for (let i = 1; i < articles.length && out.length < 3; i++) {
        const article = articles[i];
        const header = article.querySelector('[data-testid="User-Name"]')?.innerText || '';
        if (targetHandle && header.includes(targetHandle)) continue;
        // Skip ads
        if (article.innerText.includes('广告')) continue;
        const nameLines = header.split('\\n').map(s => s.trim()).filter(Boolean);
        const name = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
        const handle = nameLines.find(s => s.startsWith('@')) || '';
        const textEls = article.querySelectorAll('[data-testid="tweetText"]');
        const text = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
        if (!text) continue;
        out.push({ name, handle, text });
      }
      return JSON.stringify(out);
    })()`);
    comments = JSON.parse(commentsRaw);
  } catch { /* ignore */ }

  return {
    url: tweetUrl,
    author: rootData.name,
    handle: rootData.handle,
    datetime: rootData.datetime,
    timeText: rootData.timeText,
    text,
    images,
    videos,
    resolvedLinks,
    quotedTweet,
    thread,
    comments,
    engagement: rootData.engagement,
  };
}

// ---------------------------------------------------------------------------
// Rendering: structured data → Clipping markdown
// ---------------------------------------------------------------------------

function renderClipping(data) {
  const date = data.datetime ? data.datetime.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const title = data.text
    ? data.text.split("\n").find(l => l.trim()) || `${data.author} ${data.handle}`
    : `${data.author} ${data.handle}`;
  const shortTitle = title.length > 80 ? title.slice(0, 80) + "..." : title;

  const lines = [];

  // Frontmatter
  lines.push("---");
  lines.push(`tags: [clipping, x]`);
  lines.push(`source: ${data.url}`);
  lines.push(`author: "${data.handle}"`);
  lines.push(`created: ${date}`);
  lines.push(`status: unread`);
  lines.push("---");
  lines.push("");

  // Title
  lines.push(`# ${shortTitle}`);
  lines.push("");

  // Source callout
  lines.push(`> [!info] 来源`);
  lines.push(`> 推文：[${data.handle}](${data.url}) · ${data.timeText || date}`);
  lines.push("");

  // Body
  lines.push("## 推文正文");
  lines.push("");
  lines.push(data.text || "");
  lines.push("");

  // Root tweet media (video first, then images)
  if (data.videos.length > 0 || data.images.length > 0) {
    for (const v of data.videos) {
      lines.push(`[![视频封面](${v.poster})](${data.url})`);
      lines.push("");
    }
    for (const img of data.images) {
      lines.push(`![${img.alt || "图片"}](${img.src})`);
      lines.push("");
    }
  }

  // Quoted tweet
  if (data.quotedTweet) {
    const qt = data.quotedTweet;
    const qtDate = qt.datetime ? qt.datetime.slice(0, 10) : "";
    const qtLink = qt.url ? `[${qt.handle}](${qt.url})` : qt.handle;
    lines.push("## 引用推文");
    lines.push("");
    lines.push(`> **${qt.name}** (${qtLink}) · ${qtDate}`);
    lines.push(">");
    for (const l of (qt.text || "").split("\n")) {
      lines.push(`> ${l}`);
    }
    if (qt.videoPoster) {
      lines.push(">");
      lines.push(`> [![视频封面](${qt.videoPoster})](${qt.url || data.url})`);
    }
    lines.push("");
  }

  // Thread
  if (data.thread.length > 0) {
    for (let i = 0; i < data.thread.length; i++) {
      const t = data.thread[i];
      lines.push("---");
      lines.push("");
      lines.push(`### 🧵 Thread ${i + 1}`);
      lines.push("");
      lines.push(t.text || "");
      lines.push("");
      if (t.images) {
        for (const img of t.images) {
          lines.push(`![${img.alt || "图片"}](${img.src})`);
          lines.push("");
        }
      }
    }
  }

  // Engagement
  const e = data.engagement || {};
  lines.push("## 互动数据");
  lines.push("");
  lines.push("| 指标 | 数量 |");
  lines.push("|------|------|");
  lines.push(`| 回复 | ${e.replies || 0} |`);
  lines.push(`| 转帖 | ${e.retweets || 0} |`);
  lines.push(`| 喜欢 | ${e.likes || 0} |`);
  lines.push(`| 书签 | ${e.bookmarks || 0} |`);
  lines.push(`| 观看 | ${e.views || 0} |`);
  lines.push("");

  // Comments
  if (data.comments && data.comments.length > 0) {
    lines.push("## 精选评论");
    lines.push("");
    for (const c of data.comments) {
      lines.push(`**[${c.handle}](https://x.com/${c.handle.replace("@", "")})**${c.name ? " (" + c.name + ")" : ""}：`);
      lines.push(`> ${c.text.split("\n").join("\n> ")}`);
      lines.push("");
    }
  }

  // Links
  const realLinks = Object.entries(data.resolvedLinks || {}).filter(([tco, real]) => real && real !== tco);
  if (realLinks.length > 0) {
    lines.push("## 链接");
    lines.push("");
    for (const [, real] of realLinks) {
      lines.push(`- ${real}`);
    }
    lines.push("");
  }

  // Footer
  lines.push("## 关联");
  lines.push("");
  lines.push("- [[Learning/skills/x-clipping]]");
  lines.push("");

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// File writing
// ---------------------------------------------------------------------------

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "tweet";
}

function statusIdFromUrl(url) {
  return (String(url).match(/status\/(\d+)/) || [])[1] || "";
}

function writeClipping(data, root) {
  root = root || DEFAULT_ROOT;
  const clippingsDir = path.join(root, "Clippings");
  mkdirSync(clippingsDir, { recursive: true });

  const handle = (data.handle || "").replace("@", "");
  const titleSlug = slugify(
    (data.text || "").split("\n").find(l => l.trim()) || handle
  );
  const filename = `${titleSlug}-${handle}.md`;
  const absPath = path.join(clippingsDir, filename);

  const md = renderClipping(data);
  writeFileSync(absPath, md);
  return absPath;
}

function getClippedStatusIds(root) {
  root = root || DEFAULT_ROOT;
  const clippingsDir = path.join(root, "Clippings");
  const ids = new Set();
  if (!existsSync(clippingsDir)) return ids;
  for (const name of readdirSync(clippingsDir)) {
    if (!name.endsWith(".md")) continue;
    try {
      const content = readFileSync(path.join(clippingsDir, name), "utf8");
      const match = content.match(/source:\s*https?:\/\/x\.com\/\S+\/status\/(\d+)/);
      if (match) ids.add(match[1]);
    } catch { /* skip */ }
  }
  return ids;
}

// ---------------------------------------------------------------------------
// CLI entry point
// ---------------------------------------------------------------------------

if (require.main === module) {
  const args = process.argv.slice(2);
  const flags = args.filter(a => a.startsWith("--"));
  const positional = args.filter(a => !a.startsWith("--"));

  if (positional.length < 2) {
    console.error("Usage: clip_tweet.js <targetId> <tweetUrl> [--save] [--root=/path]");
    process.exit(1);
  }

  const [targetId, tweetUrl] = positional;
  const shouldSave = flags.includes("--save");
  const rootFlag = flags.find(f => f.startsWith("--root="));
  const root = rootFlag ? rootFlag.split("=")[1] : DEFAULT_ROOT;

  const data = clipTweet(targetId, tweetUrl);

  if (data.error) {
    console.error("Error:", data.error);
    process.exit(1);
  }

  if (shouldSave) {
    const absPath = writeClipping(data, root);
    process.stderr.write(`Saved: ${absPath}\n`);
  }

  console.log(JSON.stringify(data, null, 2));
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = { clipTweet, renderClipping, writeClipping, getClippedStatusIds, statusIdFromUrl };
