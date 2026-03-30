#!/usr/bin/env node

const { readFileSync } = require("node:fs");

const [inPath] = process.argv.slice(2);

if (!inPath) {
  console.error("Usage: node scripts/x_analyze_feed.js <feed.json>");
  process.exit(1);
}

const data = JSON.parse(readFileSync(inPath, "utf8"));

function parseChineseCount(value) {
  const s = String(value || "").trim();
  if (!s) return 0;
  const match = s.match(/([0-9]+(?:\.[0-9]+)?)(万|亿)?/);
  if (!match) return 0;
  const n = Number(match[1]);
  const unit = match[2];
  if (unit === "万") return Math.round(n * 10000);
  if (unit === "亿") return Math.round(n * 100000000);
  return Math.round(n);
}

function extractViews(item) {
  const aria = String(item.viewsAria || "");
  const m = aria.match(/([0-9,]+)\\s*次查看/);
  if (m) return Number(m[1].replace(/,/g, ""));
  return parseChineseCount(item.viewsText);
}

const enriched = data.map((item) => ({
  ...item,
  views: extractViews(item),
  likesCount: parseChineseCount(item.likes?.text),
  retweetsCount: parseChineseCount(item.retweets?.text),
  repliesCount: parseChineseCount(item.replies?.text),
  day: item.datetime ? item.datetime.slice(0, 10) : "",
}));

const byDay = Object.entries(
  enriched.reduce((acc, item) => {
    acc[item.day] = (acc[item.day] || 0) + 1;
    return acc;
  }, {})
).sort((a, b) => a[0].localeCompare(b[0]));

const topViews = [...enriched]
  .sort((a, b) => b.views - a.views)
  .slice(0, 20);

console.log(JSON.stringify({
  count: enriched.length,
  byDay,
  minDate: enriched.map(x => x.datetime).filter(Boolean).sort()[0] || null,
  maxDate: enriched.map(x => x.datetime).filter(Boolean).sort().slice(-1)[0] || null,
  topViews,
}, null, 2));
