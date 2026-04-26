#!/usr/bin/env node
/**
 * x-browser - X.com Browser Automation via Camofox
 * 
 * Unified CLI for X.com operations: clip tweets, search, browse, interact.
 */

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SCRIPTS = {
  clip:    path.join(__dirname, 'clip.js'),
  tweet:   path.join(__dirname, 'tweet.js'),
  search:  path.join(__dirname, 'search.js'),
  timeline:path.join(__dirname, 'timeline.js'),
  profile: path.join(__dirname, 'profile.js'),
};

function run(script, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn('node', [script, ...args], { stdio: ['inherit', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', d => out += d);
    child.stderr.on('data', d => err += d);
    child.on('close', code => {
      if (err) process.stderr.write(err);
      if (code === 0) {
        try { resolve(JSON.parse(out)); }
        catch { resolve(out); }
      } else {
        reject(new Error(`Exit ${code}`));
      }
    });
    child.on('error', reject);
  });
}

async function main() {
  const [cmd, subcmd, ...args] = process.argv.slice(2);

  if (!cmd || cmd === 'help') {
    console.log(`
\x1b[1mx-browser\x1b[0m — X.com Browser Automation

\x1b[33mUsage:\x1b[0m
  x clip <url> [url2...]     Clip tweet(s) to Clippings
  x search <type> [query]   Search tweets/users/trends
  x timeline <type>         Browse home/notifications/thread
  x profile <action>        View/follow/unfollow profile
  x tweet <action>          Post/like/retweet/reply
  x help                    Show this help

\x1b[33mExamples:\x1b[0m
  x clip https://x.com/user/status/123 --save
  x clip url1 url2 url3 --save
  x search tweets "AI news"
  x search trends
  x timeline home
  x timeline thread https://x.com/user/status/123
  x profile view elonmusk
  x tweet post --text "Hello!"

\x1b[33mScripts:\x1b[0m
  clip.js    — Full tweet clipping (text, images, video, thread, comments)
  search.js  — Search tweets, users, trends
  timeline.js— Browse timelines, notifications, threads
  profile.js — View profiles, follow/unfollow
  tweet.js   — Post, like, retweet, reply, delete
    `);
    return;
  }

  const script = SCRIPTS[cmd];
  if (!script) {
    console.error(`Unknown: ${cmd}`);
    console.error('Run: x help');
    process.exit(1);
  }

  try {
    const result = await run(script, [subcmd, ...args]);
    if (typeof result === 'object') {
      console.log(JSON.stringify(result, null, 2));
    }
  } catch (e) {
    // Error already shown via stderr
    process.exit(1);
  }
}

main();
