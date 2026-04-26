#!/usr/bin/env node
/**
 * x-camofox/tweet.js - Post, like, retweet, reply on X.com
 * 
 * Usage:
 *   node tweet.js post --text "Hello world" [--userId=xbot --session=main]
 *   node tweet.js like <tweet-url> [--userId=xbot --session=main]
 *   node tweet.js retweet <tweet-url> [--userId=xbot --session=main]
 *   node tweet.js reply <tweet-url> --text "Great point!" [--userId=xbot --session=main]
 *   node tweet.js quote <tweet-url> --text "My thoughts on this" [--userId=xbot --session=main]
 *   node tweet.js delete <tweet-url> [--userId=xbot --session=main]
 */

import { parseArgs } from 'util';
import { xRequest } from './lib/helpers.js';

async function postTweet(text, opts = {}) {
  const { userId = 'xbot', session = 'main' } = opts;
  
  console.error(`[post] Creating new tab for compose...`);
  
  const tab = await xRequest('POST', '/tabs', {
    userId,
    sessionKey: session,
    url: 'https://x.com/compose/post'
  });
  
  const tabId = tab.id;
  console.error(`[post] Tab created: ${tabId}`);
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  console.error(`[post] Snapshot received, looking for compose box...`);
  
  const textboxMatch = snapshot.match(/\[textbox[^\]]*e(\d+)[^\]]*tweet/i) ||
                       snapshot.match(/\[textbox[^\]]*compose/i) ||
                       snapshot.match(/\[textbox[^\]]*e(\d+)/i);
  
  if (textboxMatch) {
    const ref = textboxMatch[1] || textboxMatch[0].match(/e(\d+)/)?.[1];
    if (ref) {
      console.error(`[post] Found textbox ref e${ref}, typing...`);
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${ref}` });
      await new Promise(r => setTimeout(r, 500));
    }
  }
  
  await xRequest('POST', `/tabs/${tabId}/type`, { userId, text, pressEnter: false });
  console.error(`[post] Text typed: "${text.substring(0, 50)}..."`);
  
  await new Promise(r => setTimeout(r, 1000));
  
  snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const submitMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(post|tweet|submit|send)/i);
  if (submitMatch) {
    const submitRef = submitMatch[1];
    console.error(`[post] Clicking submit button e${submitRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${submitRef}` });
    await new Promise(r => setTimeout(r, 2000));
  }
  
  const finalSnapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const tweetIdMatch = finalSnapshot.match(/status[_\/](\d+)/);
  const tweetUrl = tweetIdMatch 
    ? `https://x.com/i/status/${tweetIdMatch[1]}`
    : 'https://x.com (tweet posted)';
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  
  return { success: true, url: tweetUrl };
}

async function likeTweet(url, opts = {}) {
  const { userId = 'xbot', session = 'main' } = opts;
  
  console.error(`[like] Opening tweet: ${url}`);
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const likeMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(like|heart|favorite)/i);
  
  if (likeMatch) {
    const likeRef = likeMatch[1];
    console.error(`[like] Clicking like button e${likeRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${likeRef}` });
    await new Promise(r => setTimeout(r, 1000));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const liked = snapshot.match(/\[button[^\]]*unlike/i);
    
    await xRequest('DELETE', `/tabs/${tabId}`);
    return { success: true, liked: !!liked };
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Like button not found' };
}

async function retweet(url, opts = {}) {
  const { userId = 'xbot', session = 'main', quote = false } = opts;
  
  console.error(`[retweet] Opening tweet: ${url}`);
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const rtMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(retweet|repost)/i);
  
  if (rtMatch) {
    const rtRef = rtMatch[1];
    console.error(`[retweet] Clicking retweet button e${rtRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${rtRef}` });
    await new Promise(r => setTimeout(r, 1500));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    if (quote) {
      const quoteMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(quote|comment|add)/i);
      if (quoteMatch) {
        await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${quoteMatch[1]}` });
        await new Promise(r => setTimeout(r, 1500));
      }
    }
    
    const confirmMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(repost|retweet|confirm)/i);
    if (confirmMatch) {
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${confirmMatch[1]}` });
      await new Promise(r => setTimeout(r, 1000));
    }
    
    await xRequest('DELETE', `/tabs/${tabId}`);
    return { success: true };
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Retweet button not found' };
}

async function replyToTweet(url, text, opts = {}) {
  const { userId = 'xbot', session = 'main' } = opts;
  
  console.error(`[reply] Opening tweet: ${url}`);
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const replyMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*reply/i);
  
  if (replyMatch) {
    const replyRef = replyMatch[1];
    console.error(`[reply] Clicking reply button e${replyRef}...`);
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${replyRef}` });
    await new Promise(r => setTimeout(r, 2000));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    const textboxMatch = snapshot.match(/\[textbox[^\]]*e(\d+)/i);
    if (textboxMatch) {
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${textboxMatch[1]}` });
      await new Promise(r => setTimeout(r, 300));
    }
    
    await xRequest('POST', `/tabs/${tabId}/type`, { userId, text, pressEnter: false });
    await new Promise(r => setTimeout(r, 1000));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    const submitMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*reply[^s]/i);
    if (submitMatch) {
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${submitMatch[1]}` });
      await new Promise(r => setTimeout(r, 2000));
    }
    
    await xRequest('DELETE', `/tabs/${tabId}`);
    return { success: true };
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Reply button not found' };
}

async function deleteTweet(url, opts = {}) {
  const { userId = 'xbot', session = 'main' } = opts;
  
  console.error(`[delete] Opening tweet: ${url}`);
  const tab = await xRequest('POST', '/tabs', { userId, sessionKey: session, url });
  const tabId = tab.id;
  
  await new Promise(r => setTimeout(r, 2000));
  
  let snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
  
  const moreMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*more/i) ||
                   snapshot.match(/\[button[^\]]*e(\d+)[^\]]*…/i);
  
  if (moreMatch) {
    await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${moreMatch[1]}` });
    await new Promise(r => setTimeout(r, 1500));
    
    snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
    
    const deleteMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*delete/i) ||
                       snapshot.match(/\[button[^\]]*e(\d+)[^\]]*删除/i);
    
    if (deleteMatch) {
      await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${deleteMatch[1]}` });
      await new Promise(r => setTimeout(r, 1500));
      
      snapshot = await xRequest('GET', `/tabs/${tabId}/snapshot?userId=${userId}`);
      const confirmMatch = snapshot.match(/\[button[^\]]*e(\d+)[^\]]*(delete|confirm|确认)/i);
      if (confirmMatch) {
        await xRequest('POST', `/tabs/${tabId}/click`, { userId, ref: `e${confirmMatch[1]}` });
        await new Promise(r => setTimeout(r, 1000));
      }
      
      await xRequest('DELETE', `/tabs/${tabId}`);
      return { success: true };
    }
  }
  
  await xRequest('DELETE', `/tabs/${tabId}`);
  return { success: false, error: 'Delete option not found' };
}

function showHelp() {
  console.log(`
x-camofox/tweet.js - X.com Interactions

Commands:
  post <options>           Post a new tweet
  like <tweet-url>        Like a tweet
  retweet <tweet-url>     Retweet
  reply <tweet-url>       Reply to a tweet
  quote <tweet-url>       Quote tweet
  delete <tweet-url>      Delete your tweet

Options:
  --text "..."            Tweet/reply text
  --userId=<id>           Camofox user ID (default: xbot)
  --session=<name>        Session key (default: main)
  --quote                 Use quote retweet instead of simple retweet
  --help                  Show this help
    `);
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    showHelp();
    return;
  }
  
  const command = args[0] || 'help';
  
  if (command === 'help') {
    showHelp();
    return;
  }
  
  const { values } = parseArgs({
    args: args.slice(1),
    options: {
      text: { type: 'string' },
      userId: { type: 'string', default: 'xbot' },
      session: { type: 'string', default: 'main' },
      quote: { type: 'boolean', default: false }
    },
    allowPositionals: true
  });
  
  let result;
  
  switch (command) {
    case 'post':
      if (!values.text) {
        console.error('Error: --text required for post');
        process.exit(1);
      }
      result = await postTweet(values.text, values);
      break;
      
    case 'like':
      result = await likeTweet(args[1], values);
      break;
      
    case 'retweet':
      result = await retweet(args[1], values);
      break;
      
    case 'reply':
      if (!values.text) {
        console.error('Error: --text required for reply');
        process.exit(1);
      }
      result = await replyToTweet(args[1], values.text, values);
      break;
      
    case 'quote':
      if (!values.text) {
        console.error('Error: --text required for quote');
        process.exit(1);
      }
      result = await retweet(args[1], { ...values, quote: true });
      break;
      
    case 'delete':
      result = await deleteTweet(args[1], values);
      break;
      
    default:
      console.error(`Unknown command: ${command}`);
      showHelp();
      process.exit(1);
  }
  
  console.log(JSON.stringify(result, null, 2));
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
