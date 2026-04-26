#!/usr/bin/env node
/**
 * builderpulse-enhance.js - Enhance BuilderPulse with camofox-browser
 * 
 * Fills gaps in Python pipeline:
 * - Reddit (403 fix)
 * - Product Hunt (parsing fix)
 * - Google Trends (rate limit fix)
 * - GitHub Trending (reliability)
 * 
 * Usage:
 *   node builderpulse-enhance.js [reddit|producthunt|trends|github|all]
 */

import fs from 'fs';
import http from 'http';

const CAMOFOX_PORT = '9377';
const BASE_URL = `http://127.0.0.1:${CAMOFOX_PORT}`;
const USER_ID = 'builderpulse';
const SESSION = 'enhance';

// ---------------------------------------------------------------------------
// HTTP Helper
// ---------------------------------------------------------------------------

function xRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 400) {
          try {
            const err = JSON.parse(data);
            reject(new Error(`Camofox ${res.statusCode}: ${err.error || data}`));
          } catch {
            reject(new Error(`Camofox ${res.statusCode}: ${data}`));
          }
          return;
        }
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(data);
        }
      });
    });

    req.on('error', err => {
      if (err.code === 'ECONNREFUSED') {
        reject(new Error(`Camofox not running. Start with: ~/Projects/camofox-browser/node server.js`));
      } else {
        reject(err);
      }
    });

    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function ensureCamofox() {
  try {
    const health = await xRequest('GET', '/health');
    if (health.ok) return true;
  } catch {
    throw new Error('Camofox not running. Start with: ~/Projects/camofox-browser/node server.js');
  }
}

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
      // Include cookies for various sites
      if (domain.includes('reddit.com') || domain.includes('producthunt.com') ||
          domain.includes('google.com') || domain.includes('github.com')) {
        cookies.push({
          domain,
          name, value,
          path: parts[2] || '/',
          secure: parts[3] === 'TRUE',
          httpOnly: parts[4] === 'TRUE'
        });
      }
    }
  }

  await xRequest('POST', `/sessions/${USER_ID}/cookies`, { cookies });
  console.error('[cookies] Injected', cookies.length, 'cookies');
}

// ---------------------------------------------------------------------------
// Collectors
// ---------------------------------------------------------------------------

async function collectReddit(subreddits = ['SideProject', 'SaaS', 'indiehackers', 'entrepreneur', 'programming']) {
  console.error('[reddit] Collecting...');
  const results = [];

  for (const subreddit of subreddits) {
    try {
      const tab = await xRequest('POST', '/tabs', {
        userId: USER_ID,
        sessionKey: SESSION,
        url: `https://www.reddit.com/r/${subreddit}/hot/`
      });
      const tabId = tab.tabId || tab.id;
      await sleep(3000);

      const jsCode = `
(() => {
  const posts = [];
  const items = document.querySelectorAll('article');
  items.forEach(item => {
    // Try multiple selectors for title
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
    
    const scoreEl = item.querySelector('[data-testid="post-score"]');
    const score = scoreEl?.textContent?.match(/[\\d,.]+/)?.[0] || '0';
    const linkEl = item.querySelector('a[href*="/r/${subreddit}/comments/"]');
    const link = linkEl?.href || '';
    const authorEl = item.querySelector('[data-testid="post-author"]');
    const author = authorEl?.textContent?.trim() || '';
    
    if (title && !title.includes('Promoted') && link) {
      posts.push({
        title: title.substring(0, 200),
        score,
        url: link,
        author
      });
    }
  });
  return JSON.stringify(posts.slice(0, 10));
})()
      `.trim();

      const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
        userId: USER_ID,
        expression: jsCode
      });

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
      userId: USER_ID,
      sessionKey: SESSION,
      url: 'https://www.producthunt.com/'
    });
    const tabId = tab.tabId || tab.id;
    await sleep(8000); // Wait longer for PH

    // Use evaluate to extract data
    const jsCode = `
(() => {
  const text = document.body.innerText || '';
  const lines = text.split('\\n');
  const products = [];
  
  // Match "N. ProductName" patterns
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
  
  // Extract URLs
  const links = document.querySelectorAll('a[href*="/products/"]');
  const urls = [];
  links.forEach(a => {
    const href = a.href;
    if (href && !urls.includes(href)) {
      urls.push(href);
    }
  });
  
  // Assign URLs to products
  for (let i = 0; i < Math.min(products.length, urls.length); i++) {
    products[i].url = urls[i];
  }
  
  return JSON.stringify(products.slice(0, 25));
})()
    `.trim();

    const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: jsCode
    });

    const jsonStr = result.result || result.value || result;
    const products = JSON.parse(jsonStr);

    console.error(`[producthunt] Found ${products.length} products`);
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);

    return { products };

  } catch (e) {
    console.error('[producthunt]:', e.message.split('\n')[0]);
    return { products: [], error: e.message };
  }
}

async function collectGitHubTrending() {
  console.error('[github] Collecting...');

  try {
    const tab = await xRequest('POST', '/tabs', {
      userId: USER_ID,
      sessionKey: SESSION,
      url: 'https://github.com/trending'
    });
    const tabId = tab.tabId || tab.id;
    await sleep(3000);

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
    
    if (title) {
      repos.push({
        name: title.substring(0, 100),
        description: desc.substring(0, 200),
        language: lang,
        stars,
        forks,
        url
      });
    }
  });
  
  return JSON.stringify(repos.slice(0, 25));
})()
    `.trim();

    const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: jsCode
    });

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

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'all';

  if (command === 'help') {
    console.log(`
builderpulse-enhance.js - Enhance BuilderPulse with camofox

Usage:
  node builderpulse-enhance.js reddit          # Reddit posts
  node builderpulse-enhance.js producthunt    # Product Hunt
  node builderpulse-enhance.js github          # GitHub Trending
  node builderpulse-enhance.js all             # All sources (default)

Output: JSON to stdout
    `);
    return;
  }

  await ensureCamofox();
  await setupCookies();

  let result;

  switch (command) {
    case 'reddit':
      result = await collectReddit();
      break;
    case 'producthunt':
      result = await collectProductHunt();
      break;
    case 'github':
      result = await collectGitHubTrending();
      break;
    case 'all':
    default:
      result = {
        reddit: await collectReddit(),
        producthunt: await collectProductHunt(),
        github: await collectGitHubTrending()
      };
      break;
  }

  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
