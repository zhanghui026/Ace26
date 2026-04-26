#!/usr/bin/env node
/**
 * x-camofox/search.js - Search X.com for tweets, users, and trends
 * 
 * Usage:
 *   node search.js tweets "keyword" [--limit=20 --userId=xbot --session=main]
 *   node search.js users "keyword" [--limit=20 --userId=xbot --session=main]
 *   node search.js trends [--userId=xbot --session=main]
 *   node search.js latest "keyword" [--limit=20]
 *   node search.js top "keyword" [--limit=20]
 *   node search.js people "keyword" [--limit=20]
 */

import { parseArgs } from 'util';
import { xRequest, waitAndSnap } from './lib/helpers.js';

async function searchTweets(query, opts = {}) {
  const { userId = 'xbot', session = 'search', limit = 20 } = opts;
  
  console.error(`[search] Searching tweets for: "${query}"`);
  
  // Use Twitter search macro or direct URL
  const searchUrl = `https://x.com/search?q=${encodeURIComponent(query)}&f=live`;
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url: searchUrl });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  const results = [];
  let lastCount = 0;
  let iterations = 0;
  const maxIterations = Math.ceil(limit / 10) + 2;
  
  while (results.length < limit && iterations < maxIterations) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    // Extract tweet articles
    const articles = snapshot.split(/\[article[^\]]*\]/).filter(a => a.trim());
    
    for (const article of articles) {
      if (results.length >= limit) break;
      
      // Extract tweet data from accessibility snapshot
      const tweet = parseTweetFromSnapshot(article);
      if (tweet && tweet.text) {
        results.push(tweet);
      }
    }
    
    if (results.length === lastCount) break; // No new tweets
    lastCount = results.length;
    
    // Scroll down
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 800 });
    await new Promise(r => setTimeout(r, 1500));
    
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    query,
    count: results.length,
    results
  };
}

async function searchUsers(query, opts = {}) {
  const { userId = 'xbot', session = 'search', limit = 20 } = opts;
  
  console.error(`[search] Searching users for: "${query}"`);
  
  const searchUrl = `https://x.com/search?q=${encodeURIComponent(query)}&f=user`;
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url: searchUrl });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  const users = [];
  let iterations = 0;
  const maxIterations = 5;
  
  while (users.length < limit && iterations < maxIterations) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    // Extract user items
    const userMatches = snapshot.matchAll(/\[listitem[^\]]*@?([a-zA-Z0-9_]+)[^\]]*\][^\[]*\[link[^\]]*e(\d+)[^\]]*follow/i);
    
    for (const match of userMatches) {
      if (users.length >= limit) break;
      const handle = match[1];
      if (!users.find(u => u.handle === handle)) {
        users.push({ handle, ref: match[2] });
      }
    }
    
    if (users.length >= limit) break;
    
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 600 });
    await new Promise(r => setTimeout(r, 1500));
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    query,
    count: users.length,
    users
  };
}

async function getTrends(opts = {}) {
  const { userId = 'xbot', session = 'trends' } = opts;
  
  console.error(`[search] Getting trends...`);
  
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url: 'https://x.com/explore' });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  // Extract trending topics
  const trends = [];
  const trendMatches = snapshot.matchAll(/#([a-zA-Z0-9_]+)/g);
  
  for (const match of trendMatches) {
    const tag = match[0];
    if (!trends.find(t => t.tag === tag)) {
      trends.push({ tag, url: `https://x.com/hashtag/${match[1]}` });
    }
    if (trends.length >= 10) break;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return { trends };
}

async function searchLatest(query, opts = {}) {
  return searchTweets(query, { ...opts });
}

async function searchTop(query, opts = {}) {
  const { userId = 'xbot', session = 'search', limit = 20 } = opts;
  
  console.error(`[search] Searching top tweets for: "${query}"`);
  
  const searchUrl = `https://x.com/search?q=${encodeURIComponent(query)}`;
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url: searchUrl });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Look for "Top" tab and click it
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  const topMatch = snapshot.match(/\[tab[^\]]*e(\d+)[^\]]*top/i);
  if (topMatch) {
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${topMatch[1]}` });
    await new Promise(r => setTimeout(r, 2000));
  }
  
  return searchTweets(query, { ...opts, session: session + '_top' });
}

function parseTweetFromSnapshot(article) {
  const tweet = {};
  
  // Extract handle
  const handleMatch = article.match(/@([a-zA-Z0-9_]+)/);
  if (handleMatch) tweet.handle = handleMatch[1];
  
  // Extract display name
  const nameMatch = article.match(/\]([A-Z][a-zA-Z\s]+)\s*@/);
  if (nameMatch) tweet.name = nameMatch[1].trim();
  
  // Extract text content (between brackets)
  const textMatches = article.match(/\[(?!.*(?:link|button|article))[^\]]{5,}\]/g);
  if (textMatches) {
    tweet.text = textMatches
      .map(t => t.slice(1, -1))
      .filter(t => !t.match(/^[a-z:]+$/i) && t.length > 10)
      .join(' ')
      .substring(0, 280);
  }
  
  // Extract timestamp
  const timeMatch = article.match(/(\d+[smhd]| yesterday)/i);
  if (timeMatch) tweet.time = timeMatch[1];
  
  // Extract engagement (replies, retweets, likes)
  const rtMatch = article.match(/(\d+)[^0-9]*retweet/i);
  if (rtMatch) tweet.retweets = parseInt(rtMatch[1]);
  const likeMatch = article.match(/(\d+)[^0-9]*like/i);
  if (likeMatch) tweet.likes = parseInt(likeMatch[1]);
  
  return tweet;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
x-camofox/search.js - X.com Search

Commands:
  tweets "keyword"        Search all tweets
  latest "keyword"       Search latest tweets
  top "keyword"          Search top tweets
  users "keyword"        Search for users
  trends                 Get current trends
  help                   Show this help

Options:
  --limit=N              Max results (default: 20)
  --userId=<id>          Camofox user ID
  --session=<name>       Session key
      `);
    return;
  }
  
  const command = args[0] || 'help';
  
  const { values, positionals } = parseArgs({
    args: args.slice(1),
    options: {
      limit: { type: 'string', default: '20' },
      userId: { type: 'string', default: 'xbot' },
      session: { type: 'string', default: 'search' }
    },
    allowPositionals: true
  });
  
  const query = positionals[0];
  const limit = parseInt(values.limit);
  
  let result;
  
  switch (command) {
    case 'tweets':
    case 'latest':
      if (!query) { console.error('Query required'); process.exit(1); }
      result = command === 'latest' 
        ? await searchLatest(query, { ...values, limit })
        : await searchTweets(query, { ...values, limit });
      break;
      
    case 'top':
      if (!query) { console.error('Query required'); process.exit(1); }
      result = await searchTop(query, { ...values, limit });
      break;
      
    case 'users':
    case 'people':
      if (!query) { console.error('Query required'); process.exit(1); }
      result = await searchUsers(query, { ...values, limit });
      break;
      
    case 'trends':
      result = await getTrends(values);
      break;
      
    case 'help':
    default:
      console.log(`
x-camofox/search.js - X.com Search

Commands:
  tweets "keyword"        Search all tweets
  latest "keyword"       Search latest tweets
  top "keyword"          Search top tweets
  users "keyword"        Search for users
  trends                 Get current trends
  help                   Show this help

Options:
  --limit=N              Max results (default: 20)
  --userId=<id>          Camofox user ID
  --session=<name>       Session key
      `);
      process.exit(command === 'help' ? 0 : 1);
  }
  
  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
