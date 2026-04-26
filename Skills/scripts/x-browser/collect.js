#!/usr/bin/env node
/**
 * collect.js - Enhanced data collection via camofox-browser
 * 
 * Solves: Reddit 403, Product Hunt blocks, Google Trends rate limits
 * Uses anti-detection camofox browser to bypass these restrictions
 * 
 * Usage:
 *   node collect.js reddit [subreddits...]
 *   node collect.js producthunt
 *   node collect.js googletrends
 *   node collect.js all
 */

import fs from 'fs';
import { xRequest } from './lib/helpers.js';

const CAMOFOX_PORT = '9377';
const BASE_URL = `http://127.0.0.1:${CAMOFOX_PORT}`;
const USER_ID = 'builderpulse';
const SESSION = 'collect';

// ---------------------------------------------------------------------------
// Cookie setup
// ---------------------------------------------------------------------------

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
      if (domain.includes('reddit.com') || domain.includes('producthunt.com') || 
          domain.includes('google.com') || domain.includes('x.com')) {
        cookies.push({
          domain: domain.startsWith('.') ? domain : domain,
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
// Helpers
// ---------------------------------------------------------------------------

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function ensureCamofox() {
  try {
    const health = await xRequest('GET', '/health');
    if (health.ok) return true;
  } catch {
    console.error('[camofox] Not running. Start with: ~/Projects/camofox-browser/node server.js');
    process.exit(1);
  }
}

function cleanText(text) {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim().substring(0, 500);
}

// ---------------------------------------------------------------------------
// Reddit Collector
// ---------------------------------------------------------------------------

async function collectReddit(subreddits = ['SideProject', 'SaaS', 'indiehackers', 'entrepreneur']) {
  console.error('[reddit] Starting collection...');
  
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
      
      // Evaluate to extract posts
      const jsCode = `
(() => {
  const posts = [];
  const items = document.querySelectorAll('article, [data-testid="post-container"]');
  items.forEach(item => {
    const titleEl = item.querySelector('h3, [data-testid="post-title"], a[href*="/r/${subreddit}/comments/"]');
    const title = titleEl?.textContent?.trim() || '';
    const scoreEl = item.querySelector('[data-testid="post-score"], [aria-label*="vote"]');
    const score = scoreEl?.textContent?.match(/[\\d,.]+/)?.[0] || '0';
    const commentsEl = item.querySelector('a[href*="/comments/"]');
    const comments = commentsEl?.textContent?.match(/[\\d,]+/)?.[0] || '0';
    const link = item.querySelector('a[href*="/r/${subreddit}/comments/"]')?.href || '';
    const author = item.querySelector('[data-testid="post-author"], [href*="/user/"]')?.textContent?.trim() || '';
    
    if (title && !title.includes('Promoted') && !title.includes('Advertisement')) {
      posts.push({
        title: title.substring(0, 200),
        score: score,
        comments: comments,
        url: link,
        author: author
      });
    }
  });
  return JSON.stringify(posts.slice(0, 15));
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
      console.error(`[reddit] r/${subreddit} failed:`, e.message.split('\n')[0]);
    }
  }
  
  return results;
}

// ---------------------------------------------------------------------------
// Product Hunt Collector  
// ---------------------------------------------------------------------------

async function collectProductHunt() {
  console.error('[producthunt] Starting collection...');
  
  try {
    const tab = await xRequest('POST', '/tabs', {
      userId: USER_ID,
      sessionKey: SESSION,
      url: 'https://www.producthunt.com/'
    });
    const tabId = tab.tabId || tab.id;
    
    await sleep(4000);
    
    // Scroll to load more content
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId: USER_ID, direction: 'down', distance: 1000 });
    await sleep(2000);
    
    // Extract products via evaluate
    const jsCode = `
(() => {
  const products = [];
  // Try multiple selectors since PH changes frequently
  const items = document.querySelectorAll('[data-testid="product-card"], .styles_productCard__jX5Xd, article, .post-card');
  
  items.forEach(item => {
    const nameEl = item.querySelector('h3, [data-testid="product-name"], a[href*="/posts/"]');
    const taglineEl = item.querySelector('[data-testid="tagline"], .tagline, p');
    const votesEl = item.querySelector('[data-testid="vote-count"], button[aria-label*="vote"], span[class*="vote"]');
    const linkEl = item.querySelector('a[href*="/posts/"]');
    
    const name = nameEl?.textContent?.trim() || '';
    const tagline = taglineEl?.textContent?.trim() || '';
    const votes = votesEl?.textContent?.match(/[\\d,]+/)?.[0] || '0';
    const url = linkEl?.href ? 'https://producthunt.com' + linkEl.href : '';
    
    // Get topics/tags
    const topics = [];
    item.querySelectorAll('a[href*="/topics/"], span[class*="topic"], [class*="tag"]').forEach(t => {
      const text = t.textContent?.trim();
      if (text && text.length < 30 && !topics.includes(text)) {
        topics.push(text);
      }
    });
    
    if (name && !name.includes('Promoted') && !name.includes('Sponsored')) {
      products.push({
        name: name.substring(0, 100),
        tagline: tagline.substring(0, 150),
        votes: votes,
        url: url,
        topics: topics.slice(0, 5)
      });
    }
  });
  
  // Also try to get from JSON data
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data.name && data.aggregateRating) {
        products.push({
          name: data.name,
          tagline: data.description || '',
          votes: data.aggregateRating?.ratingCount || '0',
          url: data.url || '',
          topics: []
        });
      }
    } catch {}
  });
  
  return JSON.stringify(products.slice(0, 20));
})()
    `.trim();
    
    const result = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: jsCode
    });
    
    const jsonStr = result.result || result.value || result;
    let products = JSON.parse(jsonStr);
    
    // Dedupe
    const seen = new Set();
    products = products.filter(p => {
      if (seen.has(p.name)) return false;
      seen.add(p.name);
      return true;
    });
    
    console.error(`[producthunt] Found ${products.length} products`);
    
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
    
    return { products };
    
  } catch (e) {
    console.error('[producthunt] Failed:', e.message.split('\n')[0]);
    return { products: [], error: e.message };
  }
}

// ---------------------------------------------------------------------------
// Google Trends Collector
// ---------------------------------------------------------------------------

async function collectGoogleTrends() {
  console.error('[google_trends] Starting collection...');
  
  const result = {
    trending_searches: [],
    rising: {}
  };
  
  try {
    // Get trending searches
    const tab = await xRequest('POST', '/tabs', {
      userId: USER_ID,
      sessionKey: SESSION,
      url: 'https://trends.google.com/trending/trendingSearches/united-states'
    });
    const tabId = tab.tabId || tab.id;
    
    await sleep(4000);
    
    const jsCode = `
(() => {
  const items = document.querySelectorAll('div[searches-table-item], .trending-list-item, article.feed-item');
  const trends = [];
  
  items.forEach(item => {
    const titleEl = item.querySelector('div.title a, .search-item-title, a[href*="/search"]');
    const title = titleEl?.textContent?.trim() || '';
    const articlesEl = item.querySelectorAll('div.articles-list a, .related-article');
    const articles = [];
    articlesEl?.forEach(a => {
      const text = a?.textContent?.trim();
      if (text) articles.push(text.substring(0, 100));
    });
    
    if (title && !title.includes('Promoted')) {
      trends.push({
        query: title.substring(0, 100),
        articles: articles.slice(0, 3)
      });
    }
  });
  
  return JSON.stringify(trends.slice(0, 20));
})()
    `.trim();
    
    const result1 = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: jsCode
    });
    
    const jsonStr = result1.result || result1.value || result1;
    result.trending_searches = JSON.parse(jsonStr);
    console.error(`[google_trends] Trending: ${result.trending_searches.length} items`);
    
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
    
  } catch (e) {
    console.error('[google_trends] Trending failed:', e.message.split('\n')[0]);
  }
  
  // Get rising searches for different categories
  const categories = ['technology', 'developers'];
  for (const cat of categories) {
    await sleep(2000);
    try {
      const tab = await xRequest('POST', '/tabs', {
        userId: USER_ID,
        sessionKey: SESSION,
        url: `https://trends.google.com/trends/trendingSearches/${cat}`
      });
      const tabId = tab.tabId || tab.id;
      
      await sleep(3000);
      
      const jsCode = `
(() => {
  const items = document.querySelectorAll('div[searches-table-item], .trending-list-item');
  const rising = [];
  
  items.forEach(item => {
    const titleEl = item.querySelector('div.title a, .search-item-title');
    const title = titleEl?.textContent?.trim() || '';
    
    // Look for percentage increase
    const valueEl = item.querySelector('[class*="increase"], [class*="rising"], .trend-value');
    const value = valueEl?.textContent?.trim() || '';
    
    if (title) {
      rising.push({
        query: title.substring(0, 80),
        value: value
      });
    }
  });
  
  return JSON.stringify(rising.slice(0, 15));
})()
      `.trim();
      
      const res = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
        userId: USER_ID,
        expression: jsCode
      });
      
      const jsonStr = res.result || res.value || res;
      result.rising[cat] = JSON.parse(jsonStr);
      console.error(`[google_trends] Rising ${cat}: ${result.rising[cat].length} items`);
      
      await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
      
    } catch (e) {
      console.error(`[google_trends] Rising ${cat} failed:`, e.message.split('\n')[0]);
    }
  }
  
  return result;
}

// ---------------------------------------------------------------------------
// GitHub Trending (bonus - via camofox)
// ---------------------------------------------------------------------------

async function collectGitHubTrending() {
  console.error('[github] Starting collection...');
  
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
    const langEl = item.querySelector('[itemprop="programmingLanguage"], span.text-bold');
    const lang = langEl?.textContent?.trim() || '';
    const starsEl = item.querySelector('a[href*="/stargazers"]');
    const stars = starsEl?.textContent?.trim() || '0';
    const forksEl = item.querySelector('a[href*="/forks"]');
    const forks = forksEl?.textContent?.trim() || '0';
    const todayStarsEl = item.querySelector('[class*="today"]');
    const todayStars = todayStarsEl?.textContent?.trim() || '';
    
    const href = titleEl?.href || '';
    const url = href.startsWith('http') ? href : (href ? 'https://github.com' + href : '');
    
    if (title) {
      repos.push({
        name: title.substring(0, 100),
        description: desc.substring(0, 200),
        language: lang,
        stars: stars,
        forks: forks,
        todayStars: todayStars,
        url: url
      });
    }
  });
  
  return JSON.stringify(repos.slice(0, 25));
})()
    `.trim();
    
    const result1 = await xRequest('POST', `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: jsCode
    });
    
    const jsonStr = result1.result || result1.value || result1;
    const repos = JSON.parse(jsonStr);
    
    console.error(`[github] Found ${repos.length} repos`);
    
    await xRequest('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
    
    return repos;
    
  } catch (e) {
    console.error('[github] Failed:', e.message.split('\n')[0]);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';
  
  if (command === 'help' || !command) {
    console.log(`
collect.js - Enhanced data collection via camofox-browser

Usage:
  node collect.js reddit [subreddit1, subreddit2...]
  node collect.js producthunt
  node collect.js googletrends
  node collect.js github
  node collect.js all

Examples:
  node collect.js reddit SideProject SaaS
  node collect.js all
    `);
    return;
  }
  
  await ensureCamofox();
  await setupCookies();
  
  let result;
  
  switch (command) {
    case 'reddit':
      result = await collectReddit(args.slice(1));
      break;
      
    case 'producthunt':
      result = await collectProductHunt();
      break;
      
    case 'googletrends':
    case 'trends':
      result = await collectGoogleTrends();
      break;
      
    case 'github':
      result = await collectGitHubTrending();
      break;
      
    case 'all':
      result = {
        reddit: await collectReddit(),
        producthunt: await collectProductHunt(),
        googletrends: await collectGoogleTrends(),
        github: await collectGitHubTrending()
      };
      break;
      
    default:
      console.error(`Unknown command: ${command}`);
      process.exit(1);
  }
  
  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
