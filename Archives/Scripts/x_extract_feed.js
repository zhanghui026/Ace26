#!/usr/bin/env node

const { execFileSync } = require("node:child_process");
const { writeFileSync } = require("node:fs");

const mode = process.argv[2];
const outPath = process.argv[3];

if (!mode || !outPath) {
  console.error("Usage: node scripts/x_extract_feed.js <following|foryou> <out.json>");
  process.exit(1);
}

const SESSION = ["--cdp", "9222"];
const START_DATE = "2026-02-27T00:00:00.000Z";
const MAX_STEPS = mode === "following" ? 180 : 90;
const SCROLL_PX = mode === "following" ? 2200 : 2400;
const WAIT_MS = mode === "following" ? 800 : 900;

function run(args) {
  return execFileSync("agent-browser", [...SESSION, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function evalJs(js) {
  return run(["eval", js]);
}

function wait(ms) {
  run(["wait", String(ms)]);
}

function scroll(px) {
  run(["scroll", "down", String(px)]);
}

function normalizeText(text) {
  return text.trim();
}

function parseJsonOutput(text) {
  let parsed = JSON.parse(normalizeText(text));
  if (typeof parsed === "string") {
    const nested = parsed.trim();
    if ((nested.startsWith("{") && nested.endsWith("}")) || (nested.startsWith("[") && nested.endsWith("]"))) {
      parsed = JSON.parse(nested);
    }
  }
  return parsed;
}

function switchTab(label) {
  const js = `(() => {
    const tab = Array.from(document.querySelectorAll('[role="tab"]'))
      .find(el => (el.textContent || '').includes(${JSON.stringify(label)}));
    if (!tab) return JSON.stringify({ ok: false, found: false });
    tab.click();
    return JSON.stringify({ ok: true, text: tab.textContent || '' });
  })()`;
  return parseJsonOutput(evalJs(js));
}

function resetToTop() {
  evalJs("window.scrollTo(0, 0); 'ok'");
  wait(2500);
}

const initJs = `(() => {
  window.__xfeed = {};
  return 'ok';
})()`;

const collectJs = `(() => {
  window.__xfeed = window.__xfeed || {};
  const norm = s => (s || '').replace(/\\u00A0/g, ' ').replace(/\\n{3,}/g, '\\n\\n').trim();
  const parseUser = block => {
    const lines = norm(block).split('\\n').map(x => x.trim()).filter(Boolean);
    return {
      name: lines.find(x => !x.startsWith('@') && x !== '·' && !x.includes('已转帖')) || '',
      handle: lines.find(x => x.startsWith('@')) || '',
      header: lines.join(' | ')
    };
  };
  const parseMetric = (article, key) => {
    const el = article.querySelector('[data-testid="' + key + '"]');
    return el ? { text: norm(el.innerText), aria: el.getAttribute('aria-label') || '' } : null;
  };
  for (const article of Array.from(document.querySelectorAll('article'))) {
    const timeEl = article.querySelector('time');
    const statusA = Array.from(article.querySelectorAll('a[href*="/status/"]'))
      .find(x => /\\/status\\/\\d+$/.test(x.href));
    if (!timeEl || !statusA) continue;
    const user = parseUser(article.querySelector('[data-testid="User-Name"]')?.innerText || '');
    const text = norm(Array.from(article.querySelectorAll('[data-testid="tweetText"]'))
      .map(n => n.innerText).join('\\n'));
    const raw = norm(article.innerText).slice(0, 3000);
    const analytics = article.querySelector('a[href*="/analytics"]');
    const contextLine = raw.split('\\n')[0] || '';
    window.__xfeed[statusA.href] = {
      url: statusA.href,
      datetime: timeEl.getAttribute('datetime'),
      timeText: timeEl.textContent,
      name: user.name,
      handle: user.handle,
      context: contextLine.includes('已转帖') ? contextLine : '',
      text,
      raw,
      replies: parseMetric(article, 'reply'),
      retweets: parseMetric(article, 'retweet'),
      likes: parseMetric(article, 'like'),
      bookmarks: parseMetric(article, 'bookmark'),
      viewsText: norm(analytics?.innerText || ''),
      viewsAria: analytics?.getAttribute('aria-label') || ''
    };
  }
  return JSON.stringify({
    count: Object.keys(window.__xfeed).length,
    dates: Object.values(window.__xfeed)
      .map(x => x.datetime)
      .filter(Boolean)
      .sort()
  });
})()`;

const dumpJs = `JSON.stringify(Object.values(window.__xfeed || {}), null, 2)`;

function earliestDate(items) {
  const dates = items.map(x => x.datetime).filter(Boolean).sort();
  return dates.length ? dates[0] : null;
}

const tabLabel = mode === "following" ? "正在关注" : "为你推荐";
const tabResult = switchTab(tabLabel);

if (!tabResult.ok) {
  console.error(`Failed to switch to tab: ${tabLabel}`);
  process.exit(2);
}

wait(3000);
resetToTop();
evalJs(initJs);

let finalItems = [];

for (let i = 0; i < MAX_STEPS; i += 1) {
  parseJsonOutput(evalJs(collectJs));
  if (i % 10 === 0) {
    const snapshot = parseJsonOutput(evalJs(dumpJs));
    finalItems = snapshot;
    const minDate = earliestDate(snapshot);
    if (mode === "following" && minDate && minDate < START_DATE) {
      break;
    }
  }
  scroll(SCROLL_PX);
  wait(WAIT_MS);
}

finalItems = parseJsonOutput(evalJs(dumpJs));
writeFileSync(outPath, JSON.stringify(finalItems, null, 2));

const minDate = earliestDate(finalItems);
const maxDate = finalItems.map(x => x.datetime).filter(Boolean).sort().slice(-1)[0] || null;

console.log(JSON.stringify({
  mode,
  count: finalItems.length,
  minDate,
  maxDate,
  outPath,
}, null, 2));
