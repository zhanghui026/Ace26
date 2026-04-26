/**
 * x-camofox/lib/x-helpers.js - Shared utilities for X.com operations via camofox
 */

import http from 'http';

/**
 * Camofox server configuration
 */
export const CAMOFOX_CONFIG = {
  port: process.env.CAMOFOX_PORT || '9377',
  host: '127.0.0.1',
  baseUrl: () => `http://${CAMOFOX_CONFIG.host}:${CAMOFOX_CONFIG.port}`
};

/**
 * Make HTTP request to camofox server
 */
export async function xRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, CAMOFOX_CONFIG.baseUrl());
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json'
      }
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
        reject(new Error(`Camofox not running on port ${CAMOFOX_CONFIG.port}. Start with: ~/Projects/camofox-browser/npm start`));
      } else {
        reject(err);
      }
    });
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * Wait and take snapshot with retry
 */
export async function waitAndSnap(tabId, userId, retries = 2) {
  for (let i = 0; i < retries; i++) {
    try {
      const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
      if (snapshot && snapshot.length > 100) {
        return snapshot;
      }
    } catch (e) {
      console.error(`Snapshot attempt ${i + 1} failed:`, e.message);
    }
    await new Promise(r => setTimeout(r, 1500));
  }
  throw new Error('Failed to get snapshot after retries');
}

/**
 * Ensure camofox server is running
 */
export async function ensureCamofoxRunning() {
  try {
    const health = await xRequest('GET', '/health');
    if (health.status === 'ok' || health.status === 'running') {
      return true;
    }
  } catch {
    // Not running, try to start it
    console.error('Camofox not running, starting...');
    const { exec } = await import('child_process');
    
    return new Promise((resolve) => {
      exec(
        'cd ~/Projects/camofox-browser && nohup node server.js > /tmp/camofox-9378.log 2>&1 &',
        (err) => {
          if (err) {
            console.error('Failed to start camofox:', err.message);
            resolve(false);
          } else {
            // Wait for startup
            setTimeout(() => resolve(true), 5000);
          }
        }
      );
    });
  }
  return true;
}

/**
 * Inject cookies from file
 */
export async function injectCookies(userId, cookieFile = '~/.camofox/cookies/cookie.txt') {
  const fs = await import('fs');
  const path = await import('path');
  
  const expandedPath = cookieFile.replace('~', process.env.HOME || '/Users/zhanghui');
  
  // Read cookie file
  let cookieText;
  try {
    cookieText = fs.readFileSync(expandedPath, 'utf8');
  } catch {
    throw new Error(`Cookie file not found: ${expandedPath}`);
  }
  
  // Parse Netscape format cookies
  const lines = cookieText.split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'));
  
  const cookies = [];
  
  for (const line of lines) {
    const parts = line.split('\t');
    if (parts.length >= 7) {
      const domain = parts[0];
      const name = parts[5];
      const value = parts[6];
      
      // Filter for x.com/twitter.com cookies
      if (domain.includes('x.com') || domain.includes('twitter.com')) {
        cookies.push({
          domain: domain.startsWith('.') ? domain : (domain === 'x.com' ? 'x.com' : domain),
          name,
          value,
          path: parts[2] || '/',
          secure: parts[3] === 'TRUE',
          httpOnly: parts[4] === 'TRUE',
          expires: parseInt(parts[4]) || -1
        });
      }
    }
  }
  
  if (cookies.length === 0) {
    throw new Error('No x.com cookies found in file. Export cookies from browser with Netscape format.');
  }
  
  // Inject cookies
  await xRequest('POST', `/sessions/${userId}/cookies`, { cookies });
  
  console.error(`[cookies] Injected ${cookies.length} cookies`);
  return cookies.length;
}

/**
 * Parse tweet from accessibility snapshot
 */
export function parseTweet(snapshot) {
  const tweet = {};
  
  // Handle
  const handleMatch = snapshot.match(/@([a-zA-Z0-9_]{1,15})/);
  if (handleMatch) tweet.handle = handleMatch[1];
  
  // Display name
  const nameMatch = snapshot.match(/\]([A-Z][a-zA-Z0-9\s]{1,30}?)\s*@/);
  if (nameMatch) tweet.name = nameMatch[1].trim();
  
  // Text - extract meaningful blocks
  const textBlocks = [];
  const blockMatches = snapshot.matchAll(/\[(?!.*(?:link|button|img|svg|heading|label))[^\]]{20,}\]/g);
  for (const match of blockMatches) {
    const text = match[1].trim();
    if (text.length > 15 && !text.match(/^[a-z_:]+$/i)) {
      textBlocks.push(text);
    }
  }
  tweet.text = textBlocks.join(' ').substring(0, 500);
  
  // Time
  const timeMatch = snapshot.match(/(\d+[smhd]\s*(?:ago)?)/i);
  if (timeMatch) tweet.time = timeMatch[1];
  
  // Metrics
  const rtMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:retweet|repost)/i);
  if (rtMatch) tweet.retweets = rtMatch[1];
  const likeMatch = snapshot.match(/(\d+[\d,.]*[KkMm]?)\s*(?:like)/i);
  if (likeMatch) tweet.likes = likeMatch[1];
  
  // URL
  const urlMatch = snapshot.match(/status[/_](\d+)/);
  if (urlMatch) {
    tweet.id = urlMatch[1];
    tweet.url = `https://x.com/${tweet.handle || 'i'}/status/${tweet.id}`;
  }
  
  return tweet;
}

/**
 * Find element ref in snapshot by text pattern
 */
export function findRef(snapshot, pattern, type = 'button') {
  const regex = new RegExp(`\\[${type}[^\\]]*e(\\d+)[^\\]]*${pattern}`, 'i');
  const match = snapshot.match(regex);
  return match ? `e${match[1]}` : null;
}

/**
 * Click element by text pattern
 */
export async function clickByText(tabId, userId, text, type = 'button') {
  const snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  const ref = findRef(snapshot, text, type);
  
  if (ref) {
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref });
    return true;
  }
  return false;
}

/**
 * Scroll down and wait
 */
export async function scrollDown(tabId, userId, distance = 800, delay = 1500) {
  await xRequest('POST', `/tabs/${tabId}/scroll`, { 
    userId, 
    direction: 'down', 
    distance 
  });
  await new Promise(r => setTimeout(r, delay));
}
