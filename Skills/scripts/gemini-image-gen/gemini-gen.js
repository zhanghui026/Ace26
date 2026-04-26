#!/usr/bin/env node
/**
 * Gemini Image Generator via Camofox
 *
 * Uses camofox-browser REST API to:
 * 1. Create a tab
 * 2. Inject Google cookies (for logged-in Gemini access)
 * 3. Navigate to gemini.google.com/app
 * 4. Type prompt and send
 * 5. Wait for image generation
 * 6. Extract generated images via fetch+blob (supports blob URLs) or canvas fallback
 * 7. Save as PNG files
 */

const fs = require("fs");
const path = require("path");

// --- Config ---
const CAMOFOX_HOST = process.env.CAMOFOX_HOST || "http://127.0.0.1:9377";
const DEFAULT_OUTPUT_DIR = process.env.GEMINI_OUTPUT_DIR || "./";
const USER_ID = process.env.GEMINI_USER_ID || "pi-agent";
const SESSION_KEY = process.env.GEMINI_SESSION_KEY || "gemini-image-gen";
const TIMEOUT_MS = parseInt(process.env.GEMINI_TIMEOUT_MS || "120000", 10);

// Cookie file auto-discovery
function resolveCookiesFile() {
  const envPath = process.env.GOOGLE_COOKIES;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates = [
    path.join(process.env.HOME, ".camofox/cookies/gemini.google.com_cookies.txt"),
    path.join(process.env.HOME, ".camofox/cookies/cookies.txt"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0]; // fallback for error message
}

const COOKIES_FILE = resolveCookiesFile();

// CLI flags
let DEBUG_MODE = false;
let KEEP_TAB = false;

// --- Helpers ---
async function camofox(method, endpoint, body) {
  const url = `${CAMOFOX_HOST}${endpoint}`;
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Camofox ${method} ${endpoint} failed: ${res.status} ${text.slice(0, 200)}`
    );
  }
  return res.json().catch(() => ({}));
}

function log(...args) {
  console.log("[gemini-gen]", ...args);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function parseCookiesFile(filePath) {
  const lines = fs
    .readFileSync(filePath, "utf8")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"));

  const cookies = [];
  for (const line of lines) {
    const parts = line.split("\t");
    if (parts.length < 7) continue;
    const [domain, flag, cookiePath, secure, expires, name, ...valueParts] =
      parts;
    if (!domain.includes("google") && !domain.includes("gemini")) continue;
    const value = valueParts.join("\t");
    cookies.push({
      name: name.trim(),
      value: value.trim(),
      domain: domain.trim(),
      path: cookiePath.trim(),
      expires: parseInt(expires.trim()) || -1,
      httpOnly: false,
      secure: secure.trim() === "TRUE",
    });
  }

  // Also inject key cookies from country-specific domains to .google.com
  const keyCookies = [
    "SID", "HSID", "SSID", "APISID", "SAPISID",
    "__Secure-1PSID", "__Secure-3PSID",
    "__Secure-1PAPISID", "__Secure-3PAPISID", "LSID",
  ];
  const extra = [];
  for (const c of cookies) {
    if (
      keyCookies.includes(c.name) &&
      c.domain.startsWith(".") &&
      c.domain.endsWith("google.com") &&
      c.domain !== ".google.com"
    ) {
      extra.push({ ...c, domain: ".google.com" });
    }
  }
  cookies.push(...extra);

  // Deduplicate by domain+path+name (keep last)
  const seen = new Map();
  for (const c of cookies) {
    const key = `${c.domain}|${c.path}|${c.name}`;
    seen.set(key, c);
  }
  return Array.from(seen.values());
}

async function getSnapshot(tabId) {
  return camofox("GET", `/tabs/${tabId}/snapshot?userId=${USER_ID}`);
}

async function saveDebugSnapshot(tabId, label) {
  if (!DEBUG_MODE) return;
  try {
    const { snapshot } = await getSnapshot(tabId);
    const debugDir = path.join(DEFAULT_OUTPUT_DIR, ".gemini-debug");
    fs.mkdirSync(debugDir, { recursive: true });
    const file = path.join(debugDir, `snapshot_${label}_${Date.now()}.txt`);
    fs.writeFileSync(file, snapshot);
    log("[debug] Snapshot saved:", file);
  } catch (e) {
    log("[debug] Failed to save snapshot:", e.message);
  }
}

async function saveDebugHtml(tabId, label) {
  if (!DEBUG_MODE) return;
  try {
    const { html } = await camofox("GET", `/tabs/${tabId}/html?userId=${USER_ID}`);
    const debugDir = path.join(DEFAULT_OUTPUT_DIR, ".gemini-debug");
    fs.mkdirSync(debugDir, { recursive: true });
    const file = path.join(debugDir, `html_${label}_${Date.now()}.html`);
    fs.writeFileSync(file, html || "");
    log("[debug] HTML saved:", file);
  } catch (e) {
    log("[debug] Failed to save HTML:", e.message);
  }
}

function findRef(snapshotText, pattern) {
  const lines = snapshotText.split("\n");
  for (const line of lines) {
    const match = line.match(/\[e(\d+)\]/);
    if (!match) continue;
    const ref = `e${match[1]}`;
    const text = line.toLowerCase();
    if (typeof pattern === "string") {
      if (text.includes(pattern.toLowerCase())) return ref;
    } else if (pattern.test(line)) {
      return ref;
    }
  }
  return null;
}

function checkLoggedIn(snapshot) {
  const loggedInSignals = [
    "Google Account",
    "New chat",
    " Gemini", // sidebar title
    "enter a prompt for gemini",
    "Share conversation",
  ];
  const loggedOutSignals = [
    "Sign in",
    "Sign up",
    "Log in",
    "欢迎使用 Gemini",
  ];

  const hasLogin = loggedInSignals.some((s) =>
    snapshot.toLowerCase().includes(s.toLowerCase())
  );
  const hasLogout = loggedOutSignals.some((s) =>
    snapshot.toLowerCase().includes(s.toLowerCase())
  );

  return hasLogin && !hasLogout;
}

// --- Image Extraction ---
async function extractImagesFetch(tabId) {
  // Primary method: fetch blob URL + FileReader (avoids tainted canvas)
  const expr = `
    (async () => {
      const imgs = Array.from(document.querySelectorAll('img'))
        .filter(img => img.alt && img.alt.includes('AI generated'));
      const results = [];
      for (let i = 0; i < imgs.length; i++) {
        const img = imgs[i];
        try {
          const res = await fetch(img.src);
          const blob = await res.blob();
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          results.push({
            index: i,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
            data: dataUrl,
            method: 'fetch'
          });
        } catch (err) {
          results.push({
            index: i,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
            data: null,
            error: err.message,
            method: 'fetch-failed'
          });
        }
      }
      return results;
    })()
  `;
  return camofox("POST", `/tabs/${tabId}/evaluate`, {
    userId: USER_ID,
    expression: expr,
  });
}

async function extractImagesCanvas(tabId) {
  // Fallback method: canvas drawImage
  const expr = `
    (() => {
      const allImgs = Array.from(document.querySelectorAll('img'));
      const largeImgs = allImgs.filter(img => (img.naturalWidth || img.width) > 200);
      return largeImgs.slice(0, 4).map((img, i) => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          return {
            index: i,
            width: canvas.width,
            height: canvas.height,
            data: canvas.toDataURL('image/png'),
            method: 'canvas'
          };
        } catch (err) {
          return {
            index: i,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
            data: null,
            error: err.message,
            method: 'canvas-failed'
          };
        }
      });
    })()
  `;
  return camofox("POST", `/tabs/${tabId}/evaluate`, {
    userId: USER_ID,
    expression: expr,
  });
}

// --- Main Flow ---
async function main() {
  const args = process.argv.slice(2);
  let prompt = null;
  let outputDir = DEFAULT_OUTPUT_DIR;

  // Parse flags
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--output" || args[i] === "-o") {
      outputDir = args[i + 1];
      i++;
    } else if (args[i] === "--debug") {
      DEBUG_MODE = true;
    } else if (args[i] === "--keep-tab") {
      KEEP_TAB = true;
    } else if (args[i] === "--help" || args[i] === "-h") {
      console.log(`
Usage: gemini-gen.js "<prompt>" [options]

Options:
  -o, --output <dir>   Output directory (default: ${DEFAULT_OUTPUT_DIR})
  --debug              Save snapshots and HTML for debugging
  --keep-tab           Don't close the tab after completion
  -h, --help           Show this help

Environment:
  CAMOFOX_HOST         Camofox server URL (default: ${CAMOFOX_HOST})
  GOOGLE_COOKIES       Path to Netscape cookies.txt (default: auto-discover)
  GEMINI_OUTPUT_DIR    Default output directory
  GEMINI_USER_ID       Camofox session userId (default: ${USER_ID})
  GEMINI_TIMEOUT_MS    Max wait time in ms (default: ${TIMEOUT_MS})

Cookie auto-discovery order:
  1. \$GOOGLE_COOKIES (if set and exists)
  2. ~/.camofox/cookies/gemini.google.com_cookies.txt
  3. ~/.camofox/cookies/cookies.txt

Examples:
  gemini-gen.js "生成一只可爱的小猫图片"
  gemini-gen.js "a cyberpunk cityscape at night" -o ~/Pictures
  gemini-gen.js "战斗机在蓝天飞行" --debug
`);
      process.exit(0);
    } else if (!args[i].startsWith("-")) {
      prompt = args[i];
    }
  }

  if (!prompt) {
    console.error("[gemini-gen] Error: No prompt provided. Use --help for usage.");
    process.exit(1);
  }

  log("Prompt:", prompt);
  log("Output:", path.resolve(outputDir));
  if (DEBUG_MODE) log("Debug mode enabled");

  // 1. Verify cookies exist
  if (!fs.existsSync(COOKIES_FILE)) {
    throw new Error(
      `Cookies file not found: ${COOKIES_FILE}\n\n` +
      `To fix:\n` +
      `1. Open Chrome and visit https://gemini.google.com (make sure you're logged in)\n` +
      `2. Export cookies using "Get cookies.txt LOCALLY" extension\n` +
      `3. Save to ~/.camofox/cookies/gemini.google.com_cookies.txt\n` +
      `4. Or set GOOGLE_COOKIES env var to your cookies file path`
    );
  }

  // 2. Parse and inject cookies
  log("Parsing cookies from:", COOKIES_FILE);
  const cookies = parseCookiesFile(COOKIES_FILE);
  if (cookies.length === 0) {
    throw new Error("No Google cookies found in file");
  }
  log(`Found ${cookies.length} Google cookies`);

  // 3. Check camofox health
  log("Checking camofox...");
  try {
    const health = await camofox("GET", "/health");
    if (!health.ok) {
      throw new Error("Camofox health check failed");
    }
    log("Camofox is ready");
  } catch (e) {
    throw new Error(
      `Cannot connect to camofox at ${CAMOFOX_HOST}. Is it running?\n` +
      `Start it with: cd ~/Projects/camofox-browser && npm start\n` +
      `Original error: ${e.message}`
    );
  }

  // 4. Clean up old session
  log("Cleaning old session...");
  try {
    await camofox("DELETE", `/sessions/${USER_ID}`);
  } catch {
    // ignore
  }

  // 5. Create tab
  log("Creating tab...");
  const tab = await camofox("POST", "/tabs", {
    userId: USER_ID,
    sessionKey: SESSION_KEY,
    url: "https://gemini.google.com/app",
  });
  const tabId = tab.tabId;
  log("Tab created:", tabId);

  // 6. Inject cookies
  log("Injecting cookies...");
  await camofox("POST", `/sessions/${USER_ID}/cookies`, { cookies });
  log("Cookies injected");

  // 7. Refresh to activate cookies
  log("Refreshing to activate login...");
  await sleep(2000);
  await camofox("POST", `/tabs/${tabId}/refresh`, { userId: USER_ID });
  await sleep(3000);

  // 8. Wait for page load & login detection
  log("Waiting for Gemini to load...");
  await sleep(3000);
  await saveDebugSnapshot(tabId, "post_refresh");

  let isLoggedIn = false;
  let loginAttempts = 0;
  const maxLoginAttempts = 3;

  while (loginAttempts < maxLoginAttempts) {
    const { snapshot: snap } = await getSnapshot(tabId);
    isLoggedIn = checkLoggedIn(snap);
    if (isLoggedIn) break;

    log(`  Login check ${loginAttempts + 1}/${maxLoginAttempts} failed, refreshing...`);
    await camofox("POST", `/tabs/${tabId}/refresh`, { userId: USER_ID });
    await sleep(4000);
    loginAttempts++;
  }

  if (!isLoggedIn) {
    await saveDebugSnapshot(tabId, "login_failed");
    throw new Error(
      `Login failed after ${maxLoginAttempts} attempts.\n\n` +
      `Possible causes:\n` +
      `1. Cookies expired — re-export from your browser after visiting gemini.google.com\n` +
      `2. Missing key cookies — ensure __Secure-1PSID, SID, HSID are present\n` +
      `3. Gemini not accessible in your region\n\n` +
      `Run with --debug to save snapshot for inspection.`
    );
  }
  log("Logged in to Gemini ✓");
  await saveDebugSnapshot(tabId, "logged_in");

  // 9. Click New chat (if available) to start fresh
  const { snapshot: snap2 } = await getSnapshot(tabId);
  const newChatRef = findRef(snap2, /New chat/);
  if (newChatRef) {
    try {
      await camofox("POST", `/tabs/${tabId}/click`, {
        userId: USER_ID,
        ref: newChatRef,
      });
      await sleep(2000);
    } catch {
      // ignore
    }
  }

  // 10. Find input textbox and type prompt
  log("Typing prompt...");
  const { snapshot: snap3 } = await getSnapshot(tabId);
  const inputRef = findRef(snap3, "enter a prompt for gemini");
  if (!inputRef) {
    await saveDebugSnapshot(tabId, "no_input");
    throw new Error(
      "Could not find Gemini input textbox.\n" +
      "The page structure may have changed. Run with --debug to inspect."
    );
  }

  await camofox("POST", `/tabs/${tabId}/type`, {
    userId: USER_ID,
    ref: inputRef,
    text: prompt,
    pressEnter: false,
  });
  await sleep(500);

  // 11. Find and click Send button
  const { snapshot: snap4 } = await getSnapshot(tabId);
  const sendRef = findRef(snap4, /send message/i);
  if (!sendRef) {
    await saveDebugSnapshot(tabId, "no_send");
    throw new Error("Could not find Send message button");
  }

  log("Sending prompt...");
  await camofox("POST", `/tabs/${tabId}/click`, {
    userId: USER_ID,
    ref: sendRef,
  });

  // 12. Wait for response with images
  log("Waiting for Gemini to generate images...");
  let attempts = 0;
  const maxAttempts = Math.ceil(TIMEOUT_MS / 3000);
  let hasImages = false;

  while (attempts < maxAttempts) {
    await sleep(3000);
    const { snapshot: snap } = await getSnapshot(tabId);

    // Check for error states
    if (
      snap.includes("无法为您创建") ||
      snap.includes("cannot create") ||
      snap.includes("登录了吗")
    ) {
      throw new Error(
        "Gemini refused to create images.\n" +
        "Account may lack image generation access or is not properly logged in."
      );
    }

    // Check for response
    if (snap.includes("Gemini said")) {
      const aiGenMatch = snap.match(/, AI generated/g);
      if (aiGenMatch) {
        log("Response received with", aiGenMatch.length, "image(s)!");
        hasImages = true;
        break;
      }
      // Sometimes response text comes before images finish loading
      const imgCount = (snap.match(/img/g) || []).length;
      if (imgCount > 0) {
        log("Response received, images may still be loading...");
        await sleep(2000);
        hasImages = true;
        break;
      }
    }

    attempts++;
    if (attempts % 5 === 0) {
      log(`  ...still waiting (${attempts * 3}s)`);
    }
  }

  if (!hasImages) {
    await saveDebugSnapshot(tabId, "timeout");
    throw new Error(
      `Timed out waiting for images after ${TIMEOUT_MS}ms.\n` +
      `Gemini may be slow or the prompt was rejected. Run with --debug to inspect.`
    );
  }

  await sleep(2000); // extra settle time
  await saveDebugSnapshot(tabId, "pre_extract");
  await saveDebugHtml(tabId, "pre_extract");

  // 13. Extract images
  log("Extracting images...");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const safePrompt = prompt
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "_")
    .slice(0, 40);

  // Try fetch+blob first (handles blob URLs without tainted canvas issues)
  let evalRes = await extractImagesFetch(tabId);
  let results = evalRes.result || [];
  let successCount = results.filter((r) => r.data && r.data.startsWith("data:image")).length;

  if (successCount === 0) {
    log("Fetch method failed, trying canvas fallback...");
    evalRes = await extractImagesCanvas(tabId);
    results = evalRes.result || [];
    successCount = results.filter((r) => r.data && r.data.startsWith("data:image")).length;
  } else {
    log("Fetch method succeeded ✓");
  }

  if (successCount === 0) {
    await saveDebugSnapshot(tabId, "extract_failed");
    throw new Error(
      "Could not extract any images from the response.\n\n" +
      "Possible causes:\n" +
      "1. Images are still loading — try again with a longer GEMINI_TIMEOUT_MS\n" +
      "2. Gemini returned text-only response\n" +
      "3. Page structure changed — run with --debug to inspect\n\n" +
      `Debug info: ${results.length} img elements found, ${results.filter(r => r.error).length} errors`
    );
  }

  // 14. Save images
  fs.mkdirSync(outputDir, { recursive: true });
  const savedPaths = [];

  for (const img of results) {
    if (!img.data || !img.data.startsWith("data:image/png;base64,")) {
      continue;
    }
    const base64 = img.data.replace(/^data:image\/png;base64,/, "");
    const buf = Buffer.from(base64, "base64");
    const filename = `${safePrompt}_${timestamp}_${img.index}.png`;
    const outPath = path.join(outputDir, filename);
    fs.writeFileSync(outPath, buf);
    savedPaths.push(outPath);
    log(`  Saved: ${path.basename(outPath)} (${buf.length} bytes, ${img.width}x${img.height})`);
  }

  if (savedPaths.length === 0) {
    throw new Error("No images were saved");
  }

  // 15. Cleanup tab (optional)
  if (!KEEP_TAB) {
    try {
      await camofox("DELETE", `/tabs/${tabId}?userId=${USER_ID}`);
      log("Tab closed");
    } catch {
      // ignore cleanup errors
    }
  } else {
    log("Tab kept for inspection:", tabId);
  }

  log("Done! Generated", savedPaths.length, "image(s)");
  console.log(
    JSON.stringify({
      success: true,
      prompt,
      images: savedPaths,
      count: savedPaths.length,
      tabId: KEEP_TAB ? tabId : null,
    })
  );
}

main().catch((err) => {
  console.error("[gemini-gen] Error:", err.message);
  if (DEBUG_MODE && err.stack) {
    console.error(err.stack);
  }
  process.exit(1);
});
