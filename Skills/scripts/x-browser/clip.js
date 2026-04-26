#!/usr/bin/env node
/**
 * clip.js - Full tweet clipping via camofox-browser
 * 
 * Extracts: full text, images, videos, quoted tweets, threads, comments, engagement
 * Saves to Obsidian Clippings format
 * 
 * Usage:
 *   node clip.js <url> [--save] [--userId=xbot]
 *   node clip.js <url1> <url2> [--save]
 */

import fs from 'fs';
import path from 'path';
import { xRequest } from './lib/helpers.js';

const CLIPPINGS_DIR = '/Users/zhanghui/2026/Clippings';

// ---------------------------------------------------------------------------
// Cookie injection helper
// ---------------------------------------------------------------------------

async function setupCamofox(userId = 'xbot') {
  const cookieText = fs.readFileSync(process.env.HOME + '/.camofox/cookies/cookie.txt', 'utf8');
  const lines = cookieText.split('\n').filter(l => l.trim() && !l.startsWith('#'));

  const cookies = [];
  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length >= 7) {
      const domain = parts[0];
      const name = parts[5];
      const value = parts[6];
      if (domain.includes('x.com') || domain.includes('twitter.com')) {
        cookies.push({
          domain: domain.startsWith('.') ? domain : (domain === 'x.com' ? '.x.com' : domain),
          name, value,
          path: parts[2] || '/',
          secure: parts[3] === 'TRUE',
          httpOnly: parts[4] === 'TRUE'
        });
      }
    }
  }

  await xRequest('POST', '/sessions/' + userId + '/cookies', { cookies });
  return cookies.length;
}

// ---------------------------------------------------------------------------
// Screenshot + evaluate helper
// ---------------------------------------------------------------------------

async function getSnapshot(tabId, userId) {
  const result = await xRequest('GET', '/tabs/' + tabId + '/snapshot?userId=' + userId);
  return result;
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ---------------------------------------------------------------------------
// Extract full tweet data via JavaScript evaluation
// ---------------------------------------------------------------------------

async function extractTweetData(tabId, userId) {
  // Use camofox's evaluate endpoint
  const jsCode = `
(() => {
  const richText = (el) => {
    let out = '';
    if (!el) return out;
    for (const node of el.childNodes) {
      if (node.nodeType === 3) out += node.textContent;
      else if (node.nodeName === 'IMG' && node.alt) out += node.alt;
      else if (node.nodeName === 'BR') out += '\\n';
      else if (node.childNodes && node.childNodes.length) out += richText(node);
    }
    return out;
  };

  const articles = document.querySelectorAll('article[data-testid="tweet"]');
  if (!articles.length) {
    // Try alternative selector
    const allArticles = document.querySelectorAll('article');
    return JSON.stringify({ articles: Array.from(allArticles).map((a, i) => {
      // Basic extraction
      const userName = a.querySelector('[data-testid="User-Name"]');
      const nameLines = (userName?.innerText || '').split('\\n').map(s => s.trim()).filter(Boolean);
      const name = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
      const handle = nameLines.find(s => s.startsWith('@')) || '';
      const textEls = a.querySelectorAll('[data-testid="tweetText"]');
      const text = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
      const timeEl = a.querySelector('time');
      const datetime = timeEl?.getAttribute('datetime') || '';
      const timeText = timeEl?.textContent || '';
      
      // Images
      const imgs = [];
      for (const img of a.querySelectorAll('img')) {
        const src = img.src || '';
        if (src.includes('pbs.twimg.com/media') || src.includes('pbs.twimg.com/tweet_video')) {
          if (!src.includes('_x96') && !src.includes('emoji') && !src.includes('hashflag')) {
            imgs.push({ src: src.replace('name=medium', 'name=large').replace('name=small', 'name=large'), alt: img.alt || '' });
          }
        }
      }
      
      // Engagement
      const group = a.querySelector('[role="group"]');
      const aria = group?.getAttribute('aria-label') || '';
      const parseNum = (p) => (aria.match(p)?.[1] || '0').replace(/,/g, '');
      
      // Links
      const links = Array.from(a.querySelectorAll('a[href]')).map(a => ({ displayed: a.textContent.trim(), href: a.href })).filter(l => l.href.includes('t.co'));
      
      return { name, handle, text, datetime, timeText, images: imgs, links, aria };
    })});
  }

  // Standard extraction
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

  // Images
  const imgs = [];
  for (const img of root.querySelectorAll('img')) {
    const src = img.src || '';
    if (src.includes('pbs.twimg.com/media') || src.includes('pbs.twimg.com/tweet_video')) {
      if (!src.includes('_x96') && !src.includes('emoji') && !src.includes('hashflag')) {
        imgs.push({ src: src.replace('name=medium', 'name=large').replace('name=small', 'name=large'), alt: img.alt || '' });
      }
    }
  }

  // Engagement
  const group = root.querySelector('[role="group"]');
  const aria = group?.getAttribute('aria-label') || '';
  const parseNum = (p) => (aria.match(p)?.[1] || '0').replace(/,/g, '');
  const engagement = {
    replies: parseNum(/([\\d,]+)\\s*回复/),
    retweets: parseNum(/([\\d,]+)\\s*次转帖/),
    likes: parseNum(/([\\d,]+)\\s*喜欢/),
    bookmarks: parseNum(/([\\d,]+)\\s*书签/),
    views: parseNum(/([\\d,]+)\\s*次观看/)
  };

  // Links
  const links = Array.from(root.querySelectorAll('a[href]')).map(a => ({ displayed: a.textContent.trim(), href: a.href })).filter(l => l.href.includes('t.co'));

  // Thread replies (same author)
  const thread = [];
  for (let i = 1; i < articles.length && thread.length < 10; i++) {
    const a = articles[i];
    const header = a.querySelector('[data-testid="User-Name"]')?.innerText || '';
    if (handle && header.includes(handle.replace('@', ''))) {
      const textEls = a.querySelectorAll('[data-testid="tweetText"]');
      const tText = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
      const tTimeEl = a.querySelector('time');
      const tImgs = Array.from(a.querySelectorAll('img')).filter(img => {
        const src = img.src || '';
        return (src.includes('pbs.twimg.com/media') || src.includes('pbs.twimg.com/tweet_video')) && !src.includes('_x96');
      }).map(img => ({ src: img.src.replace('name=medium', 'name=large'), alt: img.alt || '' }));
      const statusA = Array.from(a.querySelectorAll('a[href*="/status/"]')).find(x => /\\/status\\/\\d+$/.test(x.href));
      if (tText) {
        thread.push({ text: tText, datetime: tTimeEl?.getAttribute('datetime') || '', url: statusA?.href || '', images: tImgs });
      }
    }
  }

  // Comments (different author)
  const comments = [];
  for (let i = 1; i < articles.length && comments.length < 5; i++) {
    const a = articles[i];
    const header = a.querySelector('[data-testid="User-Name"]')?.innerText || '';
    if (handle && header.includes(handle.replace('@', ''))) continue;
    if (a.innerText?.includes('广告')) continue;
    const nameLines = header.split('\\n').map(s => s.trim()).filter(Boolean);
    const cName = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
    const cHandle = nameLines.find(s => s.startsWith('@')) || '';
    const textEls = a.querySelectorAll('[data-testid="tweetText"]');
    const cText = Array.from(textEls).map(t => richText(t)).join('\\n').trim();
    if (cText) {
      comments.push({ name: cName, handle: cHandle, text: cText });
    }
  }

  // Video poster
  const videoEl = root.querySelector('video');
  const videoPoster = videoEl?.poster || '';

  return JSON.stringify({ name, handle, text, datetime, timeText, images: imgs, videoPoster, engagement, links, thread, comments });
})()
  `.trim();

  try {
    const result = await xRequest('POST', '/tabs/' + tabId + '/evaluate', {
      userId,
      expression: jsCode
    });
    // camofox returns { ok: true, result: "..." } or just the value
    const jsonStr = result.result || result.value || result;
    if (typeof jsonStr === 'string') {
      return JSON.parse(jsonStr);
    }
    return jsonStr;
  } catch (e) {
    console.error('Evaluate error:', e.message);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Resolve t.co links
// ---------------------------------------------------------------------------

function resolveTcoUrl(tcoUrl) {
  try {
    const { execFileSync } = require('child_process');
    return execFileSync('curl', ['-sI', '-o', '/dev/null', '-w', '%{redirect_url}', tcoUrl], {
      encoding: 'utf8', timeout: 10000
    }).trim() || tcoUrl;
  } catch {
    return tcoUrl;
  }
}

// ---------------------------------------------------------------------------
// Render clipping as markdown
// ---------------------------------------------------------------------------

function renderClipping(data) {
  const date = data.datetime ? data.datetime.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const title = data.text ? data.text.split('\n').find(l => l.trim()) || data.author : (data.name || data.handle);
  const shortTitle = title.length > 80 ? title.slice(0, 80) + '...' : title;

  const lines = [];

  // Frontmatter
  lines.push('---');
  lines.push('tags: [clipping, x, claudeai]');
  lines.push(`source: ${data.url}`);
  lines.push(`author: "${data.handle}"`);
  lines.push(`created: ${date}`);
  lines.push('status: unread');
  lines.push('---');
  lines.push('');

  // Title
  lines.push(`# ${shortTitle}`);
  lines.push('');

  // Source
  lines.push('> [!info] 来源');
  lines.push(`> 推文：[${data.handle}](${data.url}) · ${data.timeText || date}`);
  lines.push('');

  // Body
  lines.push('## 推文正文');
  lines.push('');
  lines.push(data.text || '');
  lines.push('');

  // Media - video first
  if (data.videoPoster) {
    lines.push(`[![视频封面](${data.videoPoster})](${data.url})`);
    lines.push('');
  }
  for (const img of (data.images || [])) {
    lines.push(`![${img.alt || '图片'}](${img.src})`);
    lines.push('');
  }

  // Quoted tweet
  if (data.quotedTweet) {
    const qt = data.quotedTweet;
    lines.push('## 引用推文');
    lines.push('');
    lines.push(`> **${qt.name}** ([${qt.handle}](${qt.url || data.url}))`);
    lines.push('> ' + (qt.text || '').split('\n').join('\n> '));
    lines.push('');
  }

  // Thread
  if (data.thread && data.thread.length > 0) {
    lines.push('## Thread 续文');
    lines.push('');
    for (let i = 0; i < data.thread.length; i++) {
      const t = data.thread[i];
      lines.push(`### 🧵 ${i + 1}`);
      lines.push('');
      lines.push(t.text || '');
      lines.push('');
      if (t.images && t.images.length > 0) {
        for (const img of t.images) {
          lines.push(`![${img.alt || '图片'}](${img.src})`);
          lines.push('');
        }
      }
      if (t.url) {
        lines.push(`[查看原文](${t.url})`);
        lines.push('');
      }
    }
  }

  // Engagement
  const e = data.engagement || {};
  lines.push('## 互动数据');
  lines.push('');
  lines.push('| 指标 | 数量 |');
  lines.push('|------|------|');
  lines.push(`| 回复 | ${e.replies || 0} |`);
  lines.push(`| 转帖 | ${e.retweets || 0} |`);
  lines.push(`| 喜欢 | ${e.likes || 0} |`);
  lines.push(`| 书签 | ${e.bookmarks || 0} |`);
  lines.push(`| 观看 | ${e.views || 0} |`);
  lines.push('');

  // Comments
  if (data.comments && data.comments.length > 0) {
    lines.push('## 精选评论');
    lines.push('');
    for (const c of data.comments) {
      const handle = c.handle.replace('@', '');
      lines.push(`**[${c.handle}](https://x.com/${handle})**${c.name ? ' (' + c.name + ')' : ''}：`);
      lines.push('> ' + c.text.split('\n').join('\n> '));
      lines.push('');
    }
  }

  // Links
  if (data.resolvedLinks && data.resolvedLinks.length > 0) {
    lines.push('## 链接');
    lines.push('');
    for (const link of data.resolvedLinks) {
      lines.push(`- [${link}](${link})`);
    }
    lines.push('');
  }

  // Footer
  lines.push('## 关联');
  lines.push('');
  lines.push('- [[Learning/skills/x-clipping]]');
  lines.push('');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Write clipping file
// ---------------------------------------------------------------------------

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50) || 'tweet';
}

// Extract keywords from tweet text for cleaner filename
function extractKeywords(text) {
  if (!text) return '';
  
  // Clean up text first
  let clean = text
    .replace(/https?:\/\/[^\s]+/g, '')  // Remove URLs
    .replace(/@\w+/g, '')                  // Remove @mentions
    .replace(/#[\w]+/g, '')               // Remove hashtags
    .replace(/[\n\r]+/g, ' ')             // Replace newlines
    .replace(/[:：]/g, '-')               // Replace colons with dash
    .replace(/\s+/g, ' ')                 // Collapse spaces
    .trim();
  
  // Take first meaningful sentence or phrase
  const sentences = clean.split(/[.!?。！？]/).filter(s => s.trim().length > 5);
  const first = sentences[0] || clean;
  
  // Extract key words (first 4-6 significant words)
  const significant = first
    .split(/[\s,，、]+/)
    .filter(w => w.length > 3 && !/^(the|and|for|with|from|our|you|can|all|its|the)\s*$/i.test(w))
    .slice(0, 5);
  
  const result = significant.join('-').toLowerCase();
  // Clean up any remaining special chars and collapse multiple dashes
  return result.replace(/[^a-z0-9\u4e00-\u9fff-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function writeClipping(data) {
  fs.mkdirSync(CLIPPINGS_DIR, { recursive: true });

  const handle = (data.handle || '').replace('@', '');
  const date = data.datetime ? data.datetime.slice(0, 10) : '';
  
  // Extract clean keywords from text
  const keywords = extractKeywords(data.text || '');
  
  // Build filename: keywords-handle-date or date-handle-keywords
  let filename;
  if (keywords && keywords.length > 3) {
    filename = `${keywords}-${handle}`;
  } else {
    // Fallback to short slug from first line
    const firstLine = (data.text || '').split('\n')[0] || '';
    const shortSlug = slugify(firstLine).slice(0, 30);
    filename = `${shortSlug}-${handle}`;
  }
  
  // Add date suffix if name is too long or duplicate
  if (filename.length > 60 || fs.existsSync(path.join(CLIPPINGS_DIR, filename + '.md'))) {
    filename = `${filename}-${date}`;
  }
  
  filename = filename + '.md';
  const absPath = path.join(CLIPPINGS_DIR, filename);

  const md = renderClipping(data);
  fs.writeFileSync(absPath, md);
  return absPath;
}

// ---------------------------------------------------------------------------
// Main: clip a single tweet
// ---------------------------------------------------------------------------

async function clipTweet(url, opts = {}) {
  const { userId = 'xbot', session = 'clip' } = opts;
  const tabId = session + '-' + Date.now();

  // Create tab
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url
  });

  const tid = tab.tabId || tab.id;
  await sleep(3000);

  // Extract data
  const tweetData = await extractTweetData(tid, userId);

  if (!tweetData) {
    console.error('Failed to extract tweet data');
    await xRequest('DELETE', '/tabs/' + tid + '?userId=' + userId);
    return null;
  }

  // Resolve t.co links
  const resolvedLinks = [];
  let text = tweetData.text || '';
  if (tweetData.links) {
    for (const link of tweetData.links) {
      const real = resolveTcoUrl(link.href);
      resolvedLinks.push(real);
      text = text.replace(new RegExp(link.href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), real);
    }
  }

  // Build result
  const result = {
    url,
    author: tweetData.name,
    handle: tweetData.handle,
    datetime: tweetData.datetime,
    timeText: tweetData.timeText,
    text,
    images: tweetData.images || [],
    videoPoster: tweetData.videoPoster,
    engagement: tweetData.engagement,
    thread: tweetData.thread || [],
    comments: tweetData.comments || [],
    resolvedLinks
  };

  // Close tab
  await xRequest('DELETE', '/tabs/' + tid + '?userId=' + userId);

  return result;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const urls = args.filter(a => !a.startsWith('--'));
  const save = args.includes('--save');
  const userId = args.find(a => a.startsWith('--userId='))?.split('=')[1] || 'xbot';

  if (urls.length === 0) {
    console.log(`
clip.js - Full tweet clipping via camofox-browser

Usage:
  node clip.js <tweet-url> [tweet-url2...] [--save] [--userId=xbot]

Options:
  --save         Save to Clippings folder
  --userId=xxx   Camofox user ID
    `);
    return;
  }

  // Setup cookies
  await setupCamofox(userId);
  console.error('Cookies injected');

  for (const url of urls) {
    console.error('\\nClipping:', url);
    
    const data = await clipTweet(url, { userId });
    
    if (data) {
      console.log(JSON.stringify(data, null, 2));
      
      if (save) {
        const absPath = writeClipping(data);
        console.error('Saved:', absPath);
      }
    } else {
      console.error('Failed to clip:', url);
    }
  }
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
