#!/usr/bin/env node
// clip_tweet_camofox.js — deep tweet extraction via camofox-browser /evaluate.
// Mirrors ~/2026/Skills/scripts/clip_tweet.js (CDP) but uses camofox HTTP API,
// so it works headless with injected cookies (no Chrome required).
//
// Reuses renderClipping / writeClipping / statusIdFromUrl from clip_tweet.js
// unchanged — those are pure and browser-agnostic.

const { execFileSync } = require("node:child_process");
const path = require("node:path");
const os = require("node:os");

const CLIP_TWEET_PATH = path.resolve("/Users/zhanghui/2026/Skills/scripts/clip_tweet.js");
const { renderClipping, writeClipping, getClippedStatusIds, statusIdFromUrl } = require(CLIP_TWEET_PATH);

// ---- HTTP helper ----
function http(base, method, urlPath, body) {
  const args = ["-s", "-X", method, `${base}${urlPath}`, "-H", "Content-Type: application/json"];
  if (body !== undefined) args.push("--data-binary", "@-");
  const res = execFileSync("curl", args, {
    input: body !== undefined ? JSON.stringify(body) : undefined,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  try { return JSON.parse(res); } catch { return { raw: res }; }
}

function sleep(ms) { execFileSync("sleep", [String(ms / 1000)]); }

function resolveTcoUrl(tcoUrl) {
  try {
    return execFileSync("curl", ["-sI", "-o", "/dev/null", "-w", "%{redirect_url}", tcoUrl], {
      encoding: "utf8", timeout: 10000,
    }).trim() || tcoUrl;
  } catch { return tcoUrl; }
}

// ---- camofox driver ----
function makeCtx({ port = 9378, userId, tabId }) {
  const base = `http://127.0.0.1:${port}`;
  const ev = (expression) => {
    const r = http(base, "POST", `/tabs/${tabId}/evaluate`, { userId, expression });
    if (!r?.ok) throw new Error(`evaluate failed: ${JSON.stringify(r)}`);
    // Expression always JSON.stringify()s its result, so we parse back.
    // But if the expression returned a primitive, just return it raw.
    const v = r.result;
    if (typeof v === "string") { try { return JSON.parse(v); } catch { return v; } }
    return v;
  };
  const nav = (url) => {
    const r = http(base, "POST", `/tabs/${tabId}/navigate`, { userId, url });
    if (!r?.ok && !r?.snapshot && !r?.url) {
      // Some navigate responses don't include ok=true but still succeed. Only throw on explicit error.
      if (r?.error) throw new Error(`navigate failed: ${r.error}`);
    }
    return r;
  };
  return { ev, nav, base };
}

// ---- Core extraction (same JS as clip_tweet.js, executed via /evaluate) ----
function clipTweetCamofox(ctx, tweetUrl) {
  const { ev, nav } = ctx;

  const sid = statusIdFromUrl(tweetUrl);
  const currentUrl = ev("window.location.href");
  if (!String(currentUrl || "").includes(sid)) {
    nav(tweetUrl);
    sleep(3000);
  }

  // Wait for article (up to 3 retries)
  for (let r = 0; r < 3; r++) {
    const has = ev("!!document.querySelector('article')");
    if (has === true || has === "true") break;
    sleep(2000);
  }

  // 1. Root article data
  const rootData = ev(`(() => {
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
    const group = root.querySelector('[role="group"]');
    const groupAria = group?.getAttribute('aria-label') || '';
    const parseNum = (pattern) => { const m = groupAria.match(pattern); return m ? m[1] : '0'; };
    const engagement = {
      replies: parseNum(/(\\d+)\\s*回复/),
      retweets: parseNum(/(\\d+)\\s*次转帖/),
      likes: parseNum(/(\\d+)\\s*喜欢/),
      bookmarks: parseNum(/(\\d+)\\s*书签/),
      views: parseNum(/(\\d+)\\s*次观看/)
    };
    return JSON.stringify({ name, handle, text, datetime, timeText, engagement });
  })()`);

  if (!rootData) return { error: "No article found on page", url: tweetUrl };

  // 2. Images
  let images = [];
  try {
    const raw = ev(`(() => {
      const root = document.querySelectorAll('article')[0];
      if (!root) return '[]';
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
    images = (raw || []).map((img) => ({
      ...img,
      src: img.src.replace("name=medium", "name=large").replace("name=small", "name=large"),
    }));
  } catch {}

  // 3. Video posters
  let videos = [];
  try {
    videos = ev(`(() => {
      const root = document.querySelectorAll('article')[0];
      if (!root) return '[]';
      const player = root.querySelector('[data-testid="videoPlayer"]');
      if (!player) return '[]';
      return JSON.stringify([...player.querySelectorAll('video')].map(v => ({poster: v.poster || ''})).filter(v => v.poster));
    })()`) || [];
  } catch {}

  // 4. t.co resolution
  const resolvedLinks = {};
  let tcoLinks = [];
  try {
    tcoLinks = ev(`JSON.stringify([...document.querySelectorAll('article:first-of-type a[href*="t.co"]')].map(a => ({displayed: a.textContent.trim(), href: a.href})))`) || [];
    for (const link of tcoLinks) {
      if (!resolvedLinks[link.href]) resolvedLinks[link.href] = resolveTcoUrl(link.href);
    }
  } catch {}

  let text = rootData.text;
  for (const [tco, real] of Object.entries(resolvedLinks)) {
    if (real && real !== tco) {
      text = text.replace(new RegExp(tco.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), real);
    }
  }
  for (const link of tcoLinks) {
    const real = resolvedLinks[link.href];
    if (real && link.displayed && link.displayed.includes("…")) {
      text = text.replace(link.displayed, real);
    }
  }

  // 5. Quoted tweet
  let quotedTweet = null;
  try {
    const hasQuoted = ev(`!!document.querySelector('article:first-of-type div[role="link"][tabindex="0"]')`);
    if (hasQuoted === true || hasQuoted === "true") {
      const qtData = ev(`(() => {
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
      if (qtData && (qtData.text || qtData.name)) {
        // Click to get URL, then navigate back
        ev(`(() => { const el = document.querySelector('article:first-of-type div[role="link"][tabindex="0"]'); if(el){el.click(); return "ok";} return "miss"; })()`);
        sleep(2000);
        const qtUrl = ev("window.location.href");
        nav(tweetUrl);
        sleep(2000);
        let qtVideoPoster = "";
        try {
          const vPosters = ev(`JSON.stringify([...document.querySelectorAll('article:first-of-type div[role="link"][tabindex="0"] video')].map(v => v.poster).filter(Boolean))`) || [];
          if (vPosters.length) qtVideoPoster = vPosters[0];
        } catch {}
        quotedTweet = {
          name: qtData.name,
          handle: qtData.handle,
          text: qtData.text,
          datetime: qtData.datetime,
          url: String(qtUrl || "").includes("/status/") ? String(qtUrl) : "",
          videoPoster: qtVideoPoster,
        };
      }
    }
  } catch {}

  // 6. Thread (same-author replies)
  let thread = [];
  try {
    const raw = ev(`(() => {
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
      const rootStatusId = ${JSON.stringify(sid)};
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
        const sid2 = (statusA?.href || '').match(/status\\/(\\d+)/)?.[1] || '';
        if (sid2 === rootStatusId) continue;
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
    })()`) || [];
    thread = raw.slice(0, 8);
    for (const item of thread) {
      if (item.images) {
        item.images = item.images.map((img) => ({
          ...img,
          src: img.src.replace("name=medium", "name=large").replace("name=small", "name=large"),
        }));
      }
    }
  } catch {}

  // 7. Selected comments (top 3 non-author)
  let comments = [];
  try {
    comments = ev(`(() => {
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
    })()`) || [];
  } catch {}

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

module.exports = {
  clipTweetCamofox,
  makeCtx,
  renderClipping,
  writeClipping,
  getClippedStatusIds,
  statusIdFromUrl,
};

// ---- CLI ----
if (require.main === module) {
  const args = process.argv.slice(2);
  const flags = new Map(args.filter((a) => a.startsWith("--")).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }));
  const positional = args.filter((a) => !a.startsWith("--"));
  if (positional.length < 1) {
    console.error("Usage: clip_tweet_camofox.js <tweetUrl> [--tab=<id>] [--userId=xbm] [--port=9378] [--save] [--root=/path]");
    process.exit(1);
  }
  const tweetUrl = positional[0];
  const port = Number(flags.get("port") || 9378);
  const userId = flags.get("userId") || "xbm";
  const tabId = flags.get("tab");
  const root = flags.get("root") || "/Users/zhanghui/2026";
  if (!tabId) { console.error("--tab=<tabId> required for CLI mode"); process.exit(2); }

  const ctx = makeCtx({ port, userId, tabId });
  const data = clipTweetCamofox(ctx, tweetUrl);
  if (data.error) { console.error("Error:", data.error); process.exit(1); }
  if (flags.has("save")) {
    const p = writeClipping(data, root);
    process.stderr.write(`Saved: ${p}\n`);
  }
  console.log(JSON.stringify(data, null, 2));
}
