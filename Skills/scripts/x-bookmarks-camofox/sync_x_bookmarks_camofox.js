#!/usr/bin/env node
// Sync X bookmarks via camofox-browser (cookie-injected Firefox).
//
// Flow:
//   1. Lazy inject cookies from ~/.camofox/cookies/cookie.txt (filtered x/twitter)
//   2. Open x.com/i/bookmarks, scroll, collect listing via /evaluate
//   3. For each NEW bookmark: navigate to tweet page, run deep clipTweetCamofox,
//      write Clippings/{slug}-{handle}.md via renderClipping (shared with CDP variant)
//   4. Write daily summary Inbox/Unread/X/Bookmarks/{YYYY-MM-DD}.md pointing at clippings
//   5. Persist raw/{YYYY-MM-DD}-bookmarks-camofox.json for incremental dedup

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const {
  clipTweetCamofox, makeCtx,
  writeClipping, getClippedStatusIds, statusIdFromUrl,
} = require(path.resolve(__dirname, "clip_tweet_camofox.js"));

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  })
);

const ROOT = path.resolve(args.root || "/Users/zhanghui/2026");
const PORT = Number(args.port || 9378);
const USER_ID = args.userId || "xbm";
const SESSION_KEY = args.session || "bm";
const COOKIE_TXT = args.cookies || path.join(os.homedir(), ".camofox/cookies/cookie.txt");
const MAX_STEPS = Number(args["max-steps"] || 20);
const MAX_ITEMS = Number(args["max-items"] || 40);
const SCROLL_PX = Number(args["scroll-px"] || 1200);
const SETTLE_MS = Number(args["settle-ms"] || 1800);
const DEEP = args.deep !== "false";   // deep per-tweet clip (default on)

const BASE = `http://127.0.0.1:${PORT}`;
const CHANNEL_DIR = path.join(ROOT, "Inbox", "Unread", "X", "Bookmarks");
const RAW_DIR = path.join(CHANNEL_DIR, "raw");
const TODAY = new Date().toISOString().slice(0, 10);
fs.mkdirSync(RAW_DIR, { recursive: true });

function http(method, urlPath, body) {
  const a = ["-s", "-X", method, `${BASE}${urlPath}`, "-H", "Content-Type: application/json"];
  if (body !== undefined) a.push("--data-binary", "@-");
  const res = execFileSync("curl", a, {
    input: body !== undefined ? JSON.stringify(body) : undefined,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  try { return JSON.parse(res); } catch { return { raw: res }; }
}
function sleep(ms) { execFileSync("sleep", [String(ms / 1000)]); }

function loadCookies() {
  const raw = fs.readFileSync(COOKIE_TXT, "utf8");
  const seen = new Set();
  const cookies = [];
  for (const line of raw.split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const p = line.split("\t");
    if (p.length < 7) continue;
    const [domain, _flag, pth, secure, expires, name, value] = p;
    if (!(domain.endsWith(".x.com") || domain === "x.com" ||
          domain.endsWith(".twitter.com") || domain === "twitter.com")) continue;
    const key = `${domain}|${pth}|${name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cookies.push({
      name, value, domain,
      path: pth || "/",
      expires: Number(expires) > 0 ? Number(expires) : -1,
      httpOnly: false,
      secure: secure === "TRUE",
      sameSite: "Lax",
    });
  }
  return cookies;
}

const EXTRACT_BOOKMARKS = `(() => {
  const out = [];
  const articles = document.querySelectorAll('article');
  for (const a of articles) {
    const nameEl = a.querySelector('[data-testid="User-Name"]');
    const nameLines = (nameEl?.innerText || '').split('\\n').map(s => s.trim()).filter(Boolean);
    const name = nameLines.find(s => !s.startsWith('@') && s !== '·') || '';
    const handle = nameLines.find(s => s.startsWith('@')) || '';
    const statusA = [...a.querySelectorAll('a[href*="/status/"]')].find(x => /\\/status\\/\\d+$/.test(x.href));
    if (!statusA) continue;
    const url = statusA.href;
    const sid = url.match(/status\\/(\\d+)/)?.[1] || '';
    const timeEl = a.querySelector('time');
    const datetime = timeEl?.getAttribute('datetime') || '';
    const textEls = a.querySelectorAll('[data-testid="tweetText"]');
    const text = [...textEls].map(t => t.innerText).join('\\n').trim();
    out.push({ statusId: sid, url, name, handle, datetime, text });
  }
  return out;
})()`;

function loadKnownIds() {
  const ids = new Set();
  if (!fs.existsSync(RAW_DIR)) return ids;
  for (const f of fs.readdirSync(RAW_DIR)) {
    if (!f.endsWith(".json")) continue;
    try {
      const arr = JSON.parse(fs.readFileSync(path.join(RAW_DIR, f), "utf8"));
      if (Array.isArray(arr)) arr.forEach((it) => it.statusId && ids.add(it.statusId));
    } catch {}
  }
  return ids;
}

function wikiLink(absPath) {
  // Obsidian resolves by filename; strip dir + .md
  const base = path.basename(absPath, ".md");
  return `[[${base}]]`;
}

function renderDailySummary(day, items) {
  const lines = [
    "---",
    `tags: [inbox, unread, x-bookmarks, x, ${day}]`,
    `created: ${TODAY}`,
    `status: unread`,
    "channel: X/Bookmarks",
    "source-method: camofox",
    "---",
    "",
    `# X Bookmarks - ${day}`,
    "",
    `- 抓取日期: ${TODAY}`,
    `- 抓取方式: camofox (cookie-injected headless Firefox)`,
    `- 条目数: ${items.length}`,
    "",
    "## Items",
    "",
  ];
  for (const item of items) {
    lines.push(`### ${item.name || ""} ${item.handle || ""}`);
    lines.push(`${(item.datetime || "").slice(0, 10)} · [原帖](${item.url})`);
    if (item.clippingPath) lines.push(`Clipping: ${wikiLink(item.clippingPath)}`);
    else if (item.skipped) lines.push(`(已存在 Clipping，跳过)`);
    else if (item.error) lines.push(`⚠️ clip 失败: ${item.error}`);
    lines.push("");
    const preview = (item.text || "").replace(/\s+/g, " ").slice(0, 200);
    if (preview) lines.push(`> ${preview}`);
    lines.push("");
  }
  return lines.join("\n");
}

async function main() {
  const h = http("GET", "/health");
  if (!h?.ok) { console.error("camofox not healthy on", BASE, h); process.exit(1); }

  // inject cookies
  const cookies = loadCookies();
  console.error(`[sync] loaded ${cookies.length} x/twitter cookies`);
  const imp = http("POST", `/sessions/${USER_ID}/cookies`, { cookies });
  if (!imp?.ok) { console.error("[sync] cookie import failed:", imp); process.exit(2); }

  // open bookmarks tab
  const tab = http("POST", "/tabs", {
    userId: USER_ID, sessionKey: SESSION_KEY, url: "https://x.com/i/bookmarks",
  });
  const tabId = tab.id || tab.tabId;
  if (!tabId) { console.error("[sync] tab open failed:", tab); process.exit(3); }
  console.error(`[sync] tab=${tabId}`);
  sleep(SETTLE_MS + 2500);

  // scroll + collect listing
  const knownRaw = loadKnownIds();
  const knownClip = getClippedStatusIds(ROOT);
  const known = new Set([...knownRaw, ...knownClip]);
  console.error(`[sync] known ids: raw=${knownRaw.size} clippings=${knownClip.size}`);

  const byId = new Map();
  let stopStreak = 0;
  for (let step = 0; step < MAX_STEPS; step++) {
    const r = http("POST", `/tabs/${tabId}/evaluate`, { userId: USER_ID, expression: EXTRACT_BOOKMARKS });
    if (!r?.ok) { console.error("[sync] listing eval error step", step, r); break; }
    const items = r.result || [];
    let newThisStep = 0, knownThisStep = 0;
    for (const it of items) {
      if (!it.statusId || byId.has(it.statusId)) continue;
      byId.set(it.statusId, it);
      if (known.has(it.statusId)) knownThisStep++; else newThisStep++;
    }
    console.error(`[sync] step ${step}: collected=${items.length} total=${byId.size} new=${newThisStep} known-in-run=${knownThisStep}`);
    if (byId.size >= MAX_ITEMS) break;
    if (newThisStep === 0 && knownThisStep > 0) { stopStreak++; if (stopStreak >= 2) break; }
    else stopStreak = 0;
    http("POST", `/tabs/${tabId}/scroll`, { userId: USER_ID, direction: "down", pixels: SCROLL_PX });
    sleep(SETTLE_MS);
  }

  const listing = [...byId.values()];
  const rawPath = path.join(RAW_DIR, `${TODAY}-bookmarks-camofox.json`);
  fs.writeFileSync(rawPath, JSON.stringify(listing, null, 2));
  console.error(`[sync] listing → ${rawPath} (${listing.length} items)`);

  // deep clip new items
  const needClip = listing.filter((it) => !knownClip.has(it.statusId));
  const alreadyClipped = listing.filter((it) => knownClip.has(it.statusId));
  console.error(`[sync] deep-clip needed: ${needClip.length}, already clipped: ${alreadyClipped.length}`);

  const results = [];
  if (DEEP) {
    const ctx = makeCtx({ port: PORT, userId: USER_ID, tabId });
    for (const bk of needClip) {
      console.error(`[clip] ${bk.handle} ${bk.statusId} ...`);
      try {
        const data = clipTweetCamofox(ctx, bk.url);
        if (data.error) {
          results.push({ ...bk, clippingPath: null, error: data.error });
          continue;
        }
        const absPath = writeClipping(data, ROOT);
        console.error(`[clip] saved ${absPath}`);
        results.push({ ...bk, clippingPath: absPath });
      } catch (err) {
        console.error(`[clip] failed: ${err.message}`);
        results.push({ ...bk, clippingPath: null, error: err.message });
      }
    }
    // navigate back to bookmarks (best-effort)
    try {
      http("POST", `/tabs/${tabId}/navigate`, { userId: USER_ID, url: "https://x.com/i/bookmarks" });
    } catch {}
  } else {
    for (const bk of needClip) results.push({ ...bk, clippingPath: null, skipped: "deep=false" });
  }

  // daily summary: group by datetime day
  const allItems = [
    ...results,
    ...alreadyClipped.map((b) => ({ ...b, clippingPath: null, skipped: true })),
  ];
  const byDay = {};
  for (const it of allItems) {
    const day = (it.datetime || "").slice(0, 10) || TODAY;
    (byDay[day] ||= []).push(it);
  }
  const summaryFiles = [];
  for (const [day, items] of Object.entries(byDay).sort((a, b) => b[0].localeCompare(a[0]))) {
    const p = path.join(CHANNEL_DIR, `${day}.md`);
    fs.writeFileSync(p, renderDailySummary(day, items.sort((a, b) => (b.datetime || "").localeCompare(a.datetime || ""))));
    summaryFiles.push(p);
  }

  process.stdout.write(JSON.stringify({
    ok: true,
    totalListed: listing.length,
    newClipped: results.filter((r) => r.clippingPath).length,
    failed: results.filter((r) => r.error).length,
    alreadyClipped: alreadyClipped.length,
    rawPath,
    summaryFiles,
  }, null, 2) + "\n");
}

main().catch((e) => { console.error(e); process.exit(99); });
