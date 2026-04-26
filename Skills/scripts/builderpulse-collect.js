#!/usr/bin/env node
/**
 * builderpulse-collect.js - Enhanced BuilderPulse data collection
 * 
 * Collects: HN, GitHub, HuggingFace, Reddit, Product Hunt
 * With full URLs, descriptions, engagement metrics
 */

import fs from 'fs';
import http from 'http';

const CAMOFOX_PORT = '9377';
const BASE_URL = `http://127.0.0.1:${CAMOFOX_PORT}`;
const USER_ID = 'bp2';
const SESSION = 'collect';

function xRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname, port: url.port, path: url.pathname + url.search,
      method, headers: { 'Content-Type': 'application/json' }
    };
    const req = http.request(options, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve(data); }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function setupCookies() {
  const cookieText = fs.readFileSync(process.env.HOME + '/.camofox/cookies/cookie.txt', 'utf8');
  const lines = cookieText.split('\n').filter(l => l.trim() && !l.startsWith('#'));
  const cookies = [];
  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length >= 7) {
      const domain = parts[0];
      const name = parts[5];
      const value = parts[6];
      if (domain.includes('reddit') || domain.includes('producthunt') ||
          domain.includes('github') || domain.includes('hackernews')) {
        cookies.push({ domain, name, value, path: parts[2] || '/', secure: parts[3] === 'TRUE', httpOnly: parts[4] === 'TRUE' });
      }
    }
  }
  await xRequest('POST', `/sessions/${USER_ID}/cookies`, { cookies });
  console.error('[cookies] Injected', cookies.length, 'cookies');
}

// ============================================================================
// Collectors
// ============================================================================

async function collectReddit(subreddits = ['SideProject', 'SaaS', 'indiehackers', 'programming']) {
  console.error('[reddit] Collecting...');
  const results = [];

  for (const subreddit of subreddits) {
    try {
      const tab = await xRequest('POST', '/tabs', {
        userId: USER_ID, sessionKey: SESSION, url: `https://www.reddit.com/r/${subreddit}/hot/`
      });
      const tabId = tab.tabId || tab.id;
      await sleep(4000);

      const jsCode = `
(() => {
  const posts = [];
  const items = document.querySelectorAll('article');
  items.forEach(item => {
    const selectors = ['h3 a', '[data-testid="post-title"]', 'a[slot="title"]'];
    let title = '';
    for (const sel of selectors) {
      const el = item.querySelector(sel);
      if (el) {
        title = (el.textContent || el.innerText || '').trim().replace(/\\s+/g, ' ');
        if (title) break;
      }
    }
    if (!title) {
      const h3 = item.querySelector('h3');
      if (h3) title = (h3.textContent || '').replace(/\\s+/g, ' ').trim();
    }
    
    const linkEl = item.querySelector('a[href*="/r/${subreddit}/comments/"]');
    const link = linkEl?.href || '';
    
    const scoreEl = item.querySelector('[data-testid="post-score"]');
    const score = scoreEl?.textContent?.match(/[\\d,.]+/)?.[0] || '0';
    
    const commentEl = item.querySelector('a[href*="/comments/"]');
    const comments = commentEl?.textContent?.match(/[\\d,]+/)?.[0] || '0';
    
    // Get preview text
    const previewEls = item.querySelectorAll('p');
    let preview = '';
    previewEls.forEach(p => {
      const text = p.textContent?.trim() || '';
      if (text.length > 20 && text.length < 300 && !preview) preview = text;
    });
    
    // Get author
    const authorEl = item.querySelector('[data-testid="post-author"]');
    const author = authorEl?.textContent?.trim() || '';
    
    if (title && !title.includes('Promoted') && link) {
      posts.push({ title, url: link, score, comments, author, preview: preview.substring(0, 300) });
    }
  });
  return JSON.stringify(posts.slice(0, 15));
})()
      `.trim();

      const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, { userId: USER_ID, expression: jsCode });
      const jsonStr = result.result || result.value || result;
      const posts = JSON.parse(jsonStr);

      if (posts && posts.length > 0) {
        results.push({ subreddit, posts });
        console.error(`[reddit] r/${subreddit}: ${posts.length} posts`);
      }

      await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
      await sleep(1000);

    } catch (e) {
      console.error(`[reddit] r/${subreddit}:`, e.message.split('\n')[0]);
    }
  }

  return results;
}

async function collectProductHunt() {
  console.error('[producthunt] Collecting...');

  try {
    const tab = await xRequest('POST', '/tabs', {
      userId: USER_ID, sessionKey: SESSION, url: 'https://www.producthunt.com/'
    });
    const tabId = tab.tabId || tab.id;
    await sleep(8000);

    const jsCode = `
(() => {
  const text = document.body.innerText || '';
  const lines = text.split('\\n');
  const products = [];
  
  for (const line of lines) {
    const match = line.match(/^\\s*(\\d+)\\.\\s+(.+)/);
    if (match) {
      const rank = parseInt(match[1]);
      const name = match[2].trim();
      if (name && name.length > 2 && name.length < 100 && !name.includes('Promoted')) {
        products.push({ rank, name });
      }
    }
  }
  
  const links = document.querySelectorAll('a[href*="/products/"]');
  const urls = [];
  links.forEach(a => {
    const href = a.href;
    if (href && !urls.includes(href) && !href.includes('comment')) {
      urls.push(href);
    }
  });
  
  for (let i = 0; i < Math.min(products.length, urls.length); i++) {
    products[i].url = urls[i];
  }
  
  // Try to get descriptions
  const descEls = document.querySelectorAll('[class*="tagline"], [class*="description"], p');
  descEls.forEach(el => {
    const text = (el.textContent || '').trim();
    if (text.length > 30 && text.length < 200) {
      for (const p of products) {
        if (!p.description && p.name && text.toLowerCase().includes(p.name.split(' ')[0].toLowerCase())) {
          p.description = text;
        }
      }
    }
  });
  
  return JSON.stringify(products.slice(0, 25));
})()
    `.trim();

    const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, { userId: USER_ID, expression: jsCode });
    const jsonStr = result.result || result.value || result;
    const products = JSON.parse(jsonStr);

    console.error(`[producthunt] Found ${products.length} products`);
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);

    return { products };

  } catch (e) {
    console.error('[producthunt]:', e.message.split('\n')[0]);
    return { products: [] };
  }
}

async function collectGitHubTrending() {
  console.error('[github] Collecting...');

  try {
    const tab = await xRequest('POST', '/tabs', {
      userId: USER_ID, sessionKey: SESSION, url: 'https://github.com/trending'
    });
    const tabId = tab.tabId || tab.id;
    await sleep(4000);

    const jsCode = `
(() => {
  const repos = [];
  const items = document.querySelectorAll('article.Box-row');
  
  items.forEach(item => {
    const titleEl = item.querySelector('h2 a');
    const title = titleEl?.textContent?.trim()?.replace(/\\s+/g, '') || '';
    const descEl = item.querySelector('p.color-fg-muted');
    const desc = descEl?.textContent?.trim() || '';
    const langEl = item.querySelector('[itemprop="programmingLanguage"]');
    const lang = langEl?.textContent?.trim() || '';
    const starsEl = item.querySelector('a[href*="/stargazers"]');
    const stars = starsEl?.textContent?.trim() || '0';
    const forksEl = item.querySelector('a[href*="/forks"]');
    const forks = forksEl?.textContent?.trim() || '0';
    const href = titleEl?.href || '';
    const url = href.startsWith('http') ? href : (href ? 'https://github.com' + href : '');
    
    // Get today's stars
    const todayEl = item.querySelector('[class*="today"]');
    const todayStars = todayEl?.textContent?.trim() || '';
    
    if (title) {
      repos.push({ name: title, description: desc, language: lang, stars, forks, url, todayStars });
    }
  });
  
  return JSON.stringify(repos.slice(0, 25));
})()
    `.trim();

    const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, { userId: USER_ID, expression: jsCode });
    const jsonStr = result.result || result.value || result;
    const repos = JSON.parse(jsonStr);

    console.error(`[github] Found ${repos.length} repos`);
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);

    return repos;

  } catch (e) {
    console.error('[github]:', e.message.split('\n')[0]);
    return [];
  }
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const target = args[0] || 'all';

  try {
    const health = await xRequest('GET', '/health');
    if (!health.ok) throw new Error('Camofox not ready');
  } catch {
    console.error('Error: Camofox not running. Start with: ~/Projects/camofox-browser/node server.js');
    process.exit(1);
  }

  await setupCookies();

  let data = {};

  if (target === 'reddit' || target === 'all') {
    data.reddit = await collectReddit();
  }

  if (target === 'producthunt' || target === 'all') {
    data.producthunt = await collectProductHunt();
  }

  if (target === 'github' || target === 'all') {
    data.github = await collectGitHubTrending();
  }

  // Add metadata
  data.collectedAt = new Date().toISOString();
  data.collector = 'builderpulse-collect.js';

  console.log(JSON.stringify(data, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
