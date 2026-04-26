#!/usr/bin/env node
/**
 * x-camofox/timeline.js - Browse X.com timelines and feeds
 * 
 * Usage:
 *   node timeline.js home [--limit=20 --userId=xbot --session=main]
 *   node timeline.js following [--limit=20 --userId=xbot --session=main]
 *   node timeline.js notifications [--limit=20 --userId=xbot --session=main]
 *   node timeline.js list <list-id> [--limit=20]
 *   node timeline.js thread <tweet-url>
 */

import { parseArgs } from 'util';
import { xRequest, waitAndSnap } from './lib/helpers.js';

async function browseHomeTimeline(opts = {}) {
  const { userId = 'xbot', session = 'timeline', limit = 20 } = opts;
  
  console.error(`[timeline] Loading home timeline...`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: 'https://x.com/home'
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const tweets = [];
  let lastCount = 0;
  let iterations = 0;
  const maxIterations = Math.ceil(limit / 10) + 3;
  
  while (tweets.length < limit && iterations < maxIterations) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    const articles = snapshot.split(/\[article[^\]]*\]/).filter(a => a.trim());
    
    for (const article of articles) {
      if (tweets.length >= limit) break;
      
      const tweet = parseTweetFromSnapshot(article);
      if (tweet && tweet.text && !tweets.find(t => t.url === tweet.url)) {
        tweets.push(tweet);
      }
    }
    
    if (tweets.length === lastCount) {
      // Try scrolling again
      await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 1000 });
      await new Promise(r => setTimeout(r, 2000));
      
      const retry = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
      const retryArticles = retry.split(/\[article[^\]]*\]/).filter(a => a.trim());
      for (const article of retryArticles) {
        if (tweets.length >= limit) break;
        const tweet = parseTweetFromSnapshot(article);
        if (tweet && tweet.text && !tweets.find(t => t.url === tweet.url)) {
          tweets.push(tweet);
        }
      }
      
      if (tweets.length === lastCount) break;
    }
    
    lastCount = tweets.length;
    
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 800 });
    await new Promise(r => setTimeout(r, 1500));
    
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    type: 'home',
    count: tweets.length,
    tweets
  };
}

async function browseFollowingTimeline(opts = {}) {
  const { userId = 'xbot', session = 'following', limit = 20 } = opts;
  
  console.error(`[timeline] Loading following timeline...`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: 'https://x.com/i/following'
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const tweets = [];
  let iterations = 0;
  const maxIterations = Math.ceil(limit / 10) + 3;
  
  while (tweets.length < limit && iterations < maxIterations) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const articles = snapshot.split(/\[article[^\]]*\]/).filter(a => a.trim());
    
    for (const article of articles) {
      if (tweets.length >= limit) break;
      const tweet = parseTweetFromSnapshot(article);
      if (tweet && tweet.text) tweets.push(tweet);
    }
    
    if (tweets.length < limit) {
      await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 800 });
      await new Promise(r => setTimeout(r, 1500));
    }
    
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    type: 'following',
    count: tweets.length,
    tweets
  };
}

async function browseNotifications(opts = {}) {
  const { userId = 'xbot', session = 'notifs', limit = 20 } = opts;
  
  console.error(`[timeline] Loading notifications...`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: 'https://x.com/notifications'
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const notifications = [];
  let iterations = 0;
  
  while (notifications.length < limit && iterations < 8) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    // Parse notification items
    const items = snapshot.split(/\[listitem[^\]]*\]/).filter(a => a.trim());
    
    for (const item of items) {
      if (notifications.length >= limit) break;
      
      const notif = parseNotification(item);
      if (notif && notif.type) notifications.push(notif);
    }
    
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 600 });
    await new Promise(r => setTimeout(r, 1500));
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    type: 'notifications',
    count: notifications.length,
    notifications
  };
}

async function browseList(listId, opts = {}) {
  const { userId = 'xbot', session = 'list', limit = 20 } = opts;
  
  console.error(`[timeline] Loading list: ${listId}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/i/lists/${listId}`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const tweets = [];
  let iterations = 0;
  
  while (tweets.length < limit && iterations < 6) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const articles = snapshot.split(/\[article[^\]]*\]/).filter(a => a.trim());
    
    for (const article of articles) {
      if (tweets.length >= limit) break;
      const tweet = parseTweetFromSnapshot(article);
      if (tweet && tweet.text) tweets.push(tweet);
    }
    
    await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 800 });
    await new Promise(r => setTimeout(r, 1500));
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    type: 'list',
    listId,
    count: tweets.length,
    tweets
  };
}

async function readThread(tweetUrl, opts = {}) {
  const { userId = 'xbot', session = 'thread' } = opts;
  
  console.error(`[timeline] Reading thread: ${tweetUrl}`);
  
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url: tweetUrl });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  // Extract main tweet
  const mainTweet = parseTweetFromSnapshot(snapshot);
  
  // Look for thread replies
  const threadReplies = [];
  
  // Click "Show more replies" or similar
  const moreRepliesMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(more|repl|展开)/i);
  if (moreRepliesMatch) {
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${moreRepliesMatch[1]}` });
    await new Promise(r => setTimeout(r, 2000));
  }
  
  const updatedSnapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  // Extract thread context
  const threadContext = updatedSnapshot.split(/\[article[^\]]*\]/);
  
  for (let i = 1; i < threadContext.length; i++) {
    const reply = parseTweetFromSnapshot(threadContext[i]);
    if (reply && reply.text) {
      threadReplies.push(reply);
    }
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    type: 'thread',
    url: tweetUrl,
    mainTweet,
    replies: threadReplies
  };
}

function parseTweetFromSnapshot(snapshot) {
  const tweet = {};
  
  // Handle and name
  const handleMatch = snapshot.match(/@([a-zA-Z0-9_]{1,15})/);
  if (handleMatch) tweet.handle = handleMatch[1];
  
  const nameMatch = snapshot.match(/\]([A-Z][a-zA-Z0-9\s]{1,30})\s*@/);
  if (nameMatch) tweet.name = nameMatch[1].trim();
  
  // Tweet text - extract meaningful text blocks
  const textBlocks = [];
  const blockMatches = snapshot.matchAll(/\[(?!.*(?:link|button|img|svg|heading))[^\]]{15,}\]/g);
  for (const match of blockMatches) {
    const text = match[1].trim();
    if (text.length > 20 && !text.match(/^[a-z:]+$/i)) {
      textBlocks.push(text);
    }
  }
  tweet.text = textBlocks.join(' ').substring(0, 500);
  
  // Timestamp
  const timeMatch = snapshot.match(/(\d+[smhd]\s*(?:ago)?| yesterday|\d+:\d+)/i);
  if (timeMatch) tweet.time = timeMatch[1];
  
  // Engagement metrics
  const metrics = {};
  const rtMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:retweet|repost)/i);
  if (rtMatch) metrics.retweets = rtMatch[1];
  const likeMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:like|❤️)/i);
  if (likeMatch) metrics.likes = likeMatch[1];
  const replyMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:reply|repl)/i);
  if (replyMatch) metrics.replies = replyMatch[1];
  
  if (Object.keys(metrics).length > 0) tweet.metrics = metrics;
  
  // Extract tweet ID from URL if present
  const urlMatch = snapshot.match(/status[/_](\d+)/);
  if (urlMatch) {
    tweet.id = urlMatch[1];
    tweet.url = `https://x.com/${tweet.handle || 'i'}/status/${tweet.id}`;
  }
  
  return tweet;
}

function parseNotification(item) {
  const notif = {};
  
  // Notification type
  if (item.match(/like|heart|❤️/i)) notif.type = 'like';
  else if (item.match(/retweet|repost/i)) notif.type = 'retweet';
  else if (item.match(/reply|repl/i)) notif.type = 'reply';
  else if (item.match(/follow/i)) notif.type = 'follow';
  else if (item.match(/mention|@/i)) notif.type = 'mention';
  else notif.type = 'other';
  
  // User
  const userMatch = item.match(/@([a-zA-Z0-9_]+)/);
  if (userMatch) notif.user = userMatch[1];
  
  // Time
  const timeMatch = item.match(/(\d+[smhd]| yesterday)/i);
  if (timeMatch) notif.time = timeMatch[1];
  
  // Text preview
  const textMatch = item.match(/\]([^[]{20,100})\[/);
  if (textMatch) notif.preview = textMatch[1].trim();
  
  return notif;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
x-camofox/timeline.js - Browse X.com Timelines

Commands:
  home                  Browse home timeline
  following             Browse following timeline
  notifications         Browse notifications
  list <list-id>        Browse a list
  thread <tweet-url>    Read a thread
  help                  Show this help

Options:
  --limit=N             Max items (default: 20)
  --userId=<id>         Camofox user ID
  --session=<name>      Session key
      `);
    return;
  }
  
  const command = args[0] || 'help';
  
  const { values, positionals } = parseArgs({
    args: args.slice(1),
    options: {
      limit: { type: 'string', default: '20' },
      userId: { type: 'string', default: 'xbot' },
      session: { type: 'string', default: 'timeline' }
    },
    allowPositionals: true
  });
  
  const limit = parseInt(values.limit);
  
  let result;
  
  switch (command) {
    case 'home':
      result = await browseHomeTimeline({ ...values, limit });
      break;
      
    case 'following':
      result = await browseFollowingTimeline({ ...values, limit });
      break;
      
    case 'notifications':
    case 'notifs':
      result = await browseNotifications({ ...values, limit });
      break;
      
    case 'list':
      const listId = positionals[0];
      if (!listId) { console.error('List ID required'); process.exit(1); }
      result = await browseList(listId, { ...values, limit });
      break;
      
    case 'thread':
      const tweetUrl = positionals[0];
      if (!tweetUrl) { console.error('Tweet URL required'); process.exit(1); }
      result = await readThread(tweetUrl, values);
      break;
      
    case 'help':
    default:
      console.log(`
x-camofox/timeline.js - Browse X.com Timelines

Commands:
  home                  Browse home timeline
  following             Browse following timeline
  notifications         Browse notifications
  list <list-id>        Browse a list
  thread <tweet-url>    Read a thread
  help                  Show this help

Options:
  --limit=N             Max items (default: 20)
  --userId=<id>         Camofox user ID
  --session=<name>      Session key
      `);
      process.exit(command === 'help' ? 0 : 1);
  }
  
  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
