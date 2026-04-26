#!/usr/bin/env node
/**
 * x-camofox/profile.js - X.com Profile operations
 * 
 * Usage:
 *   node profile.js view <handle> [--userId=xbot --session=main]
 *   node profile.js follow <handle> [--userId=xbot --session=main]
 *   node profile.js unfollow <handle> [--userId=xbot --session=main]
 *   node profile.js followers <handle> [--limit=20]
 *   node profile.js following <handle> [--limit=20]
 */

import { parseArgs } from 'util';
import { xRequest } from './lib/helpers.js';

async function viewProfile(handle, opts = {}) {
  const { userId = 'xbot', session = 'profile' } = opts;
  
  const cleanHandle = handle.replace('@', '');
  console.error(`[profile] Viewing profile: @${cleanHandle}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/${cleanHandle}`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const profile = parseProfile(snapshot);
  profile.handle = cleanHandle;
  
  // Get tabs info for pinned tweets
  const tabsMatch = snapshot.match(/\[tab[^\]]*e(\d+)[^\]]*(tweets|posts)[^\]]*\]/i);
  if (tabsMatch) {
    // Click tweets tab to see tweets
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${tabsMatch[1]}` });
    await new Promise(r => setTimeout(r, 1500));
    
    const tweetsSnapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    profile.recentTweets = parseTweetsFromSnapshot(tweetsSnapshot).slice(0, 5);
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return profile;
}

async function followUser(handle, opts = {}) {
  const { userId = 'xbot', session = 'follow' } = opts;
  
  const cleanHandle = handle.replace('@', '');
  console.error(`[profile] Following @${cleanHandle}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/${cleanHandle}`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  // Find follow button
  const followMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(follow|关注)/i);
  
  if (followMatch) {
    const followRef = followMatch[1];
    console.error(`[profile] Clicking follow button e${followRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${followRef}` });
    await new Promise(r => setTimeout(r, 1500));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const following = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(following|正在关注|unfollow)/i);
    
    await xRequest('DELETE', `/tabs/${tabId}`);
    
    return { 
      success: true, 
      handle: cleanHandle,
      following: !!following
    };
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Follow button not found' };
}

async function unfollowUser(handle, opts = {}) {
  const { userId = 'xbot', session = 'follow' } = opts;
  
  const cleanHandle = handle.replace('@', '');
  console.error(`[profile] Unfollowing @${cleanHandle}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/${cleanHandle}`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  // Find following/following button
  const followingMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(following|正在关注)/i);
  
  if (followingMatch) {
    const followingRef = followingMatch[1];
    console.error(`[profile] Clicking unfollow button e${followingRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${followingRef}` });
    await new Promise(r => setTimeout(r, 1500));
    
    // Confirm unfollow if needed
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const confirmMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(unfollow|取消关注)/i);
    if (confirmMatch) {
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${confirmMatch[1]}` });
      await new Promise(r => setTimeout(r, 1000));
    }
    
    await xRequest('DELETE', `/tabs/${tabId}`);
    return { success: true, handle: cleanHandle, following: false };
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Following button not found' };
}

async function getFollowers(handle, opts = {}) {
  const { userId = 'xbot', session = 'followers', limit = 20 } = opts;
  
  const cleanHandle = handle.replace('@', '');
  console.error(`[profile] Getting followers of @${cleanHandle}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/${cleanHandle}/followers`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const followers = [];
  let iterations = 0;
  
  while (followers.length < limit && iterations < 6) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    // Extract user items
    const users = parseUsersFromSnapshot(snapshot);
    for (const user of users) {
      if (followers.length >= limit) break;
      if (!followers.find(u => u.handle === user.handle)) {
        followers.push(user);
      }
    }
    
    if (followers.length < limit) {
      await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 600 });
      await new Promise(r => setTimeout(r, 1500));
    }
    
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    handle: cleanHandle,
    type: 'followers',
    count: followers.length,
    users: followers
  };
}

async function getFollowing(handle, opts = {}) {
  const { userId = 'xbot', session = 'following', limit = 20 } = opts;
  
  const cleanHandle = handle.replace('@', '');
  console.error(`[profile] Getting following of @${cleanHandle}`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: `https://x.com/${cleanHandle}/following`
  });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2500));
  
  const following = [];
  let iterations = 0;
  
  while (following.length < limit && iterations < 6) {
    const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    const users = parseUsersFromSnapshot(snapshot);
    for (const user of users) {
      if (following.length >= limit) break;
      if (!following.find(u => u.handle === user.handle)) {
        following.push(user);
      }
    }
    
    if (following.length < limit) {
      await xRequest('POST', `/tabs/${tabId}/scroll`, { userId, direction: 'down', distance: 600 });
      await new Promise(r => setTimeout(r, 1500));
    }
    
    iterations++;
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return {
    handle: cleanHandle,
    type: 'following',
    count: following.length,
    users: following
  };
}

function parseProfile(snapshot) {
  const profile = {};
  
  // Bio
  const bioMatch = snapshot.match(/\[paragraph[^\]]*\]?([^\[]{20,300})/i);
  if (bioMatch) profile.bio = bioMatch[1].trim();
  
  // Location
  const locationMatch = snapshot.match(/(?:location|📍)\s*[:\-]?\s*([^\[\n]{2,50})/i);
  if (locationMatch) profile.location = locationMatch[1].trim();
  
  // Website
  const websiteMatch = snapshot.match(/(?:website|link|url)\s*[:\-]?\s*(https?:\/\/[^\s\]\[]+)/i);
  if (websiteMatch) profile.website = websiteMatch[1];
  
  // Join date
  const joinMatch = snapshot.match(/join(?:ed)?\s*(?:date\s*)?[:\-]?\s*([^\[\n]{5,30})/i);
  if (joinMatch) profile.joined = joinMatch[1].trim();
  
  // Following/Followers counts
  const followingMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:following|关注)/i);
  if (followingMatch) profile.following = followingMatch[1];
  
  const followersMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:followers|粉丝|追随者)/i);
  if (followersMatch) profile.followers = followersMatch[1];
  
  // Verified status
  profile.verified = snapshot.includes('verified') || snapshot.includes('✓');
  
  // Banner image indicator
  profile.hasBanner = snapshot.match(/\[image[^\]]*banner/i) !== null;
  
  return profile;
}

function parseUsersFromSnapshot(snapshot) {
  const users = [];
  
  // Match user list items with handles
  const userMatches = snapshot.matchAll(/@([a-zA-Z0-9_]{1,15})/g);
  for (const match of userMatches) {
    const handle = match[1];
    if (!users.find(u => u.handle === handle) && handle.length >= 2) {
      users.push({ handle });
    }
  }
  
  return users;
}

function parseTweetsFromSnapshot(snapshot) {
  const tweets = [];
  const articles = snapshot.split(/\[article[^\]]*\]/).filter(a => a.trim());
  
  for (const article of articles) {
    const tweet = {};
    
    const handleMatch = article.match(/@([a-zA-Z0-9_]+)/);
    if (handleMatch) tweet.handle = handleMatch[1];
    
    // Extract text
    const textBlocks = [];
    const blockMatches = article.matchAll(/\[(?!.*(?:link|button|img|svg))[^\]]{15,}\]/g);
    for (const m of blockMatches) {
      const text = m[1].trim();
      if (text.length > 20 && !text.match(/^[a-z:]+$/i)) {
        textBlocks.push(text);
      }
    }
    tweet.text = textBlocks.join(' ').substring(0, 280);
    
    // Metrics
    const timeMatch = article.match(/(\d+[smhd])/i);
    if (timeMatch) tweet.time = timeMatch[1];
    
    const urlMatch = article.match(/status[/_](\d+)/);
    if (urlMatch) {
      tweet.id = urlMatch[1];
      tweet.url = `https://x.com/${tweet.handle || 'i'}/status/${tweet.id}`;
    }
    
    if (tweet.text) tweets.push(tweet);
  }
  
  return tweets;
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
x-camofox/profile.js - X.com Profile Operations

Commands:
  view <handle>          View a profile
  follow <handle>        Follow a user
  unfollow <handle>      Unfollow a user
  followers <handle>     Get user's followers
  following <handle>     Get who user is following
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
      session: { type: 'string', default: 'profile' }
    },
    allowPositionals: true
  });
  
  const handle = positionals[0]?.replace('@', '');
  const limit = parseInt(values.limit);
  
  let result;
  
  switch (command) {
    case 'view':
      if (!handle) { console.error('Handle required'); process.exit(1); }
      result = await viewProfile(handle, values);
      break;
      
    case 'follow':
      if (!handle) { console.error('Handle required'); process.exit(1); }
      result = await followUser(handle, values);
      break;
      
    case 'unfollow':
      if (!handle) { console.error('Handle required'); process.exit(1); }
      result = await unfollowUser(handle, values);
      break;
      
    case 'followers':
      if (!handle) { console.error('Handle required'); process.exit(1); }
      result = await getFollowers(handle, { ...values, limit });
      break;
      
    case 'following':
      if (!handle) { console.error('Handle required'); process.exit(1); }
      result = await getFollowing(handle, { ...values, limit });
      break;
      
    case 'help':
    default:
      console.log(`
x-camofox/profile.js - X.com Profile Operations

Commands:
  view <handle>          View a profile
  follow <handle>        Follow a user
  unfollow <handle>      Unfollow a user
  followers <handle>     Get user's followers
  following <handle>     Get who user is following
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
