#!/usr/bin/env node
/**
 * Google AI Studio Image Generator via Camofox
 *
 * Uses camofox-browser REST API to:
 * 1. Create a tab
 * 2. Inject Google cookies
 * 3. Navigate to gemini.google.com/app first (avoids aistudio timeout)
 * 4. Then navigate to aistudio.google.com/prompts/new_chat
 * 5. Select Image Generation category
 * 6. Select Nano Banana model
 * 7. Type prompt and click Run
 * 8. Wait for image generation
 * 9. Extract generated images via fetch+blob or canvas fallback
 * 10. Save as PNG files
 */

const fs = require("fs");
const path = require("path");

// --- Config ---
const CAMOFOX_HOST = process.env.CAMOFOX_HOST || "http://127.0.0.1:9377";
const DEFAULT_OUTPUT_DIR = process.env.AISTUDIO_OUTPUT_DIR || path.join(process.env.HOME, "2026/Design/AI-Gen", new Date().toISOString().slice(0, 7));
const USER_ID = process.env.AISTUDIO_USER_ID || "pi-agent";
const SESSION_KEY = process.env.AISTUDIO_SESSION_KEY || "aistudio-image-gen";
const TIMEOUT_MS = parseInt(process.env.AISTUDIO_TIMEOUT_MS || "180000", 10);
const IMAGE_MODEL = process.env.AISTUDIO_IMAGE_MODEL || "nano-banana-2"; // nano-banana | nano-banana-pro | nano-banana-2

// Cookie file auto-discovery
function resolveCookiesFile() {
  const envPath = process.env.GOOGLE_COOKIES;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates = [
    path.join(process.env.HOME, ".camofox/cookies/aistudio.google.com_cookies.txt"),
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
  console.log("[aistudio-gen]", ...args);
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
    if (!domain.includes("google") && !domain.includes("aistudio")) continue;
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
    "__Host-GAPS", "ACCOUNT_CHOOSER", "SMSV",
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
    const debugDir = path.join(DEFAULT_OUTPUT_DIR, ".aistudio-debug");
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
    const { result: html } = await camofox("POST", `/tabs/${tabId}/evaluate`, {
      userId: USER_ID,
      expression: "document.documentElement.outerHTML",
    });
    const debugDir = path.join(DEFAULT_OUTPUT_DIR, ".aistudio-debug");
    fs.mkdirSync(debugDir, { recursive: true });
    const file = path.join(debugDir, `html_${label}_${Date.now()}.html`);
    fs.writeFileSync(file, html || "");
    log("[debug] HTML saved:", file);
  } catch (e) {
    log("[debug] Failed to save HTML:", e.message);
  }
}

function findRef(snapshotText, patterns) {
  const lines = snapshotText.split("\n");
  for (const line of lines) {
    const match = line.match(/\[e(\d+)\]/);
    if (!match) continue;
    const ref = `e${match[1]}`;
    const lowerLine = line.toLowerCase();
    for (const pattern of patterns) {
      if (typeof pattern === "string") {
        if (lowerLine.includes(pattern.toLowerCase())) return ref;
      } else if (pattern.test(line)) {
        return ref;
      }
    }
  }
  return null;
}

function findAllRefs(snapshotText, patterns) {
  const matches = [];
  const lines = snapshotText.split("\n");
  for (const line of lines) {
    const match = line.match(/\[e(\d+)\]/);
    if (!match) continue;
    const ref = `e${match[1]}`;
    const lowerLine = line.toLowerCase();
    for (const pattern of patterns) {
      if (typeof pattern === "string") {
        if (lowerLine.includes(pattern.toLowerCase())) {
          matches.push({ ref, line: line.trim() });
          break;
        }
      } else if (pattern.test(line)) {
        matches.push({ ref, line: line.trim() });
        break;
      }
    }
  }
  return matches;
}

function checkLoggedIn(snapshot) {
  const loggedInSignals = [
    "Google Account",
    "AI Studio",
    "New chat",
    "Sign out",
    "Enter a prompt",
    "Playground",
    "Model category",
  ];
  const loggedOutSignals = [
    "Sign in",
    "Sign up",
    "Log in",
    "Use your Google Account",
  ];

  const snapLower = snapshot.toLowerCase();
  const hasLogin = loggedInSignals.some((s) =>
    snapLower.includes(s.toLowerCase())
  );
  const hasLogout = loggedOutSignals.some((s) =>
    snapLower.includes(s.toLowerCase())
  );

  return hasLogin && !hasLogout;
}

// --- Image Extraction ---
async function extractImagesFetch(tabId) {
  const expr = `
    (async () => {
      const imgs = Array.from(document.querySelectorAll('img'))
        .filter(img => {
          const alt = img.alt || '';
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          return (alt.includes('Generated Image') || (w > 200 && h > 200));
        });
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
  const expr = `
    (() => {
      const allImgs = Array.from(document.querySelectorAll('img'));
      const largeImgs = allImgs.filter(img => {
        const alt = img.alt || '';
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        return alt.includes('Generated Image') || (w > 200 && h > 200);
      });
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
Usage: aistudio-gen.js "<prompt>" [options]

Options:
  -o, --output <dir>   Output directory (default: ${DEFAULT_OUTPUT_DIR})
  --debug              Save snapshots and HTML for debugging
  --keep-tab           Don't close the tab after completion
  -h, --help           Show this help

Environment:
  CAMOFOX_HOST         Camofox server URL (default: ${CAMOFOX_HOST})
  GOOGLE_COOKIES       Path to Netscape cookies.txt (default: auto-discover)
  AISTUDIO_OUTPUT_DIR  Default output directory
  AISTUDIO_USER_ID     Camofox session userId (default: ${USER_ID})
  AISTUDIO_TIMEOUT_MS  Max wait time in ms (default: ${TIMEOUT_MS})
  AISTUDIO_IMAGE_MODEL Image model to use: nano-banana (default), nano-banana-pro, nano-banana-2

Cookie auto-discovery order:
  1. \$GOOGLE_COOKIES (if set and exists)
  2. ~/.camofox/cookies/aistudio.google.com_cookies.txt
  3. ~/.camofox/cookies/gemini.google.com_cookies.txt
  4. ~/.camofox/cookies/cookies.txt

Examples:
  aistudio-gen.js "a cute cat in space"
  aistudio-gen.js "cyberpunk city" -o ~/Pictures
  aistudio-gen.js "sunset over mountains" --debug
`);
      process.exit(0);
    } else if (!args[i].startsWith("-")) {
      prompt = args[i];
    }
  }

  if (!prompt) {
    console.error("[aistudio-gen] Error: No prompt provided. Use --help for usage.");
    process.exit(1);
  }

  log("Prompt:", prompt);
  log("Model:", IMAGE_MODEL);
  log("Output:", path.resolve(outputDir));
  if (DEBUG_MODE) log("Debug mode enabled");

  // 1. Verify cookies exist
  if (!fs.existsSync(COOKIES_FILE)) {
    throw new Error(
      `Cookies file not found: ${COOKIES_FILE}\n\n` +
      `To fix:\n` +
      `1. Open Chrome and visit https://aistudio.google.com (make sure you're logged in)\n` +
      `2. Export cookies using "Get cookies.txt LOCALLY" extension\n` +
      `3. Save to ~/.camofox/cookies/aistudio.google.com_cookies.txt\n` +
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

  // 5. Create tab and navigate to Gemini first (avoids aistudio timeout on fresh session)
  log("Creating tab...");
  const tab = await camofox("POST", "/tabs", {
    userId: USER_ID,
    sessionKey: SESSION_KEY,
    url: "https://gemini.google.com/app",
  });
  const tabId = tab.tabId;
  log("Tab created:", tabId);

  // 6. Inject cookies (must be after tab creation)
  log("Injecting cookies...");
  await camofox("POST", `/sessions/${USER_ID}/cookies`, { cookies });
  log("Cookies injected");
  await sleep(2000);

  // 7. Refresh Gemini to activate login
  log("Activating login via Gemini...");
  await camofox("POST", `/tabs/${tabId}/refresh`, { userId: USER_ID });
  await sleep(5000);
  await saveDebugSnapshot(tabId, "gemini_post_refresh");

  // 8. Verify login on Gemini
  let isLoggedIn = false;
  let loginAttempts = 0;
  const maxLoginAttempts = 3;

  while (loginAttempts < maxLoginAttempts) {
    const { snapshot: snap } = await getSnapshot(tabId);
    isLoggedIn = checkLoggedIn(snap);
    if (isLoggedIn) break;

    log(`  Login check ${loginAttempts + 1}/${maxLoginAttempts} failed, refreshing...`);
    await camofox("POST", `/tabs/${tabId}/refresh`, { userId: USER_ID });
    await sleep(5000);
    loginAttempts++;
  }

  if (!isLoggedIn) {
    await saveDebugSnapshot(tabId, "login_failed");
    throw new Error(
      `Login failed after ${maxLoginAttempts} attempts.\n\n` +
      `Possible causes:\n` +
      `1. Cookies expired — re-export from your browser after visiting aistudio.google.com or gemini.google.com\n` +
      `2. Missing key cookies — ensure __Secure-1PSID, SID, HSID are present\n` +
      `3. Google services not accessible in your region\n\n` +
      `Run with --debug to save snapshot for inspection.`
    );
  }
  log("Logged in ✓");
  await saveDebugSnapshot(tabId, "logged_in");

  // 9. Navigate to AI Studio
  log("Navigating to AI Studio...");
  await camofox("POST", `/tabs/${tabId}/navigate`, {
    userId: USER_ID,
    url: "https://aistudio.google.com/prompts/new_chat",
  });
  await sleep(6000); // wait for aistudio to load
  await saveDebugSnapshot(tabId, "aistudio_loaded");

  // 10. Click "Image Generation" category
  log("Selecting Image Generation...");
  const { snapshot: snapCat } = await getSnapshot(tabId);
  const imageGenRef = findRef(snapCat, [
    "Image Generation",
    "image generation",
  ]);
  if (!imageGenRef) {
    await saveDebugSnapshot(tabId, "no_image_gen_category");
    throw new Error(
      "Could not find Image Generation category button.\n" +
      "The page structure may have changed. Run with --debug to inspect."
    );
  }
  await camofox("POST", `/tabs/${tabId}/click`, {
    userId: USER_ID,
    ref: imageGenRef,
  });
  await sleep(3000);
  await saveDebugSnapshot(tabId, "after_image_gen_click");

  // 11. Select image model
  log("Selecting model:", IMAGE_MODEL);
  const { snapshot: snapModel } = await getSnapshot(tabId);
  let modelRef = null;

  if (IMAGE_MODEL === "nano-banana-2") {
    modelRef = findRef(snapModel, ["Nano Banana 2"]);
  } else if (IMAGE_MODEL === "nano-banana-pro") {
    modelRef = findRef(snapModel, ["Nano Banana Pro"]);
  } else {
    // Default: Nano Banana (free tier)
    // Need to match exactly "Nano Banana" but not "Nano Banana 2" or "Nano Banana Pro"
    const nanoRefs = findAllRefs(snapModel, [/Nano Banana(?!\s*(2|Pro))/i]);
    if (nanoRefs.length > 0) {
      modelRef = nanoRefs[0].ref;
    }
  }

  if (!modelRef) {
    // Fallback: try any model button
    const modelButtons = findAllRefs(snapModel, [/Nano Banana/i]);
    if (modelButtons.length > 0) {
      modelRef = modelButtons[0].ref;
      log("  Fallback model selected:", modelButtons[0].line);
    }
  }

  if (!modelRef) {
    await saveDebugSnapshot(tabId, "no_model");
    throw new Error(
      `Could not find image model: ${IMAGE_MODEL}\n` +
      "The page structure may have changed. Run with --debug to inspect."
    );
  }

  await camofox("POST", `/tabs/${tabId}/click`, {
    userId: USER_ID,
    ref: modelRef,
  });
  await sleep(3000);
  await saveDebugSnapshot(tabId, "after_model_select");

  // 12. Find input textbox and type prompt
  log("Typing prompt...");
  const { snapshot: snapInput } = await getSnapshot(tabId);
  const inputRef = findRef(snapInput, [
    "Enter a prompt",
  ]);

  if (!inputRef) {
    await saveDebugSnapshot(tabId, "no_input");
    throw new Error(
      "Could not find AI Studio input textbox.\n" +
      "The page structure may have changed. Run with --debug to inspect."
    );
  }

  await camofox("POST", `/tabs/${tabId}/type`, {
    userId: USER_ID,
    ref: inputRef,
    text: prompt,
    pressEnter: false,
  });
  await sleep(1000);

  // 13. Find and click Run button
  log("Clicking Run...");
  const { snapshot: snapRun } = await getSnapshot(tabId);
  const runRef = findRef(snapRun, ["Run"]);

  if (!runRef) {
    await saveDebugSnapshot(tabId, "no_run");
    throw new Error(
      "Could not find Run button.\n" +
      "The page structure may have changed. Run with --debug to inspect."
    );
  }

  await camofox("POST", `/tabs/${tabId}/click`, {
    userId: USER_ID,
    ref: runRef,
  });

  // 14. Wait for response with images
  log("Waiting for AI Studio to generate images...");
  let attempts = 0;
  const maxAttempts = Math.ceil(TIMEOUT_MS / 4000);
  let hasImages = false;

  while (attempts < maxAttempts) {
    await sleep(4000);
    const { snapshot: snap } = await getSnapshot(tabId);

    // Check for error states
    if (
      snap.includes("无法为您创建") ||
      snap.includes("cannot create") ||
      snap.includes("unavailable") ||
      snap.includes("error") ||
      snap.includes("No API key selected")
    ) {
      // "No API key selected" might be just a warning, not necessarily fatal
      if (snap.includes("No API key selected") && !snap.includes("Response ready")) {
        log("  Warning: No API key selected. Free tier may have limits.");
      }
    }

    // Primary: check for "Response ready"
    if (snap.includes("Response ready")) {
      log("Response ready!");
      // Check if images are present
      const imgRef = findRef(snap, ["Generated Image"]);
      if (imgRef) {
        hasImages = true;
        break;
      }
    }

    // Alternative: check for Generated Image alt text
    const imgRef = findRef(snap, ["Generated Image"]);
    if (imgRef) {
      log("Generated image detected!");
      hasImages = true;
      break;
    }

    // Alternative: check for large images via evaluate
    try {
      const evalRes = await camofox("POST", `/tabs/${tabId}/evaluate`, {
        userId: USER_ID,
        expression: `Array.from(document.querySelectorAll('img')).filter(i => (i.naturalWidth||i.width) > 200).length`,
      });
      const largeImgCount = evalRes.result || 0;
      if (largeImgCount > 0) {
        log(`Response received, ${largeImgCount} large image(s) detected...`);
        hasImages = true;
        break;
      }
    } catch {
      // ignore evaluate error
    }

    attempts++;
    if (attempts % 5 === 0) {
      log(`  ...still waiting (${attempts * 4}s)`);
      await saveDebugSnapshot(tabId, `waiting_${attempts}`);
    }
  }

  if (!hasImages) {
    await saveDebugSnapshot(tabId, "timeout");
    throw new Error(
      `Timed out waiting for images after ${TIMEOUT_MS}ms.\n` +
      `AI Studio may be slow, require an API key, or the prompt was rejected. Run with --debug to inspect.`
    );
  }

  await sleep(3000); // extra settle time for images to fully load
  await saveDebugSnapshot(tabId, "pre_extract");
  await saveDebugHtml(tabId, "pre_extract");

  // 15. Extract images
  log("Extracting images...");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const safePrompt = prompt
    .replace(/[^a-zA-Z0-9一-龥]/g, "_")
    .slice(0, 40);

  // Try fetch+blob first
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
      "1. Images are still loading — try again with a longer AISTUDIO_TIMEOUT_MS\n" +
      "2. AI Studio returned text-only response\n" +
      "3. Page structure changed — run with --debug to inspect\n\n" +
      `Debug info: ${results.length} img elements found, ${results.filter(r => r.error).length} errors`
    );
  }

  // 16. Save images
  fs.mkdirSync(outputDir, { recursive: true });
  const savedPaths = [];

  for (const img of results) {
    if (!img.data || !img.data.startsWith("data:image/")) {
      continue;
    }
    const mimeMatch = img.data.match(/^data:image\/(png|jpeg|jpg|webp);base64,/);
    if (!mimeMatch) {
      log("  Skipped unsupported image format:", img.data.slice(0, 30));
      continue;
    }
    const ext = mimeMatch[1] === "jpeg" ? "jpg" : mimeMatch[1];
    const base64 = img.data.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    const buf = Buffer.from(base64, "base64");
    const filename = `${safePrompt}_${timestamp}_${img.index}.${ext}`;
    const outPath = path.join(outputDir, filename);
    fs.writeFileSync(outPath, buf);
    savedPaths.push(outPath);
    log(`  Saved: ${path.basename(outPath)} (${buf.length} bytes, ${img.width}x${img.height})`);
  }

  if (savedPaths.length === 0) {
    throw new Error("No images were saved");
  }

  // 17. Cleanup tab (optional)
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
  console.error("[aistudio-gen] Error:", err.message);
  if (DEBUG_MODE && err.stack) {
    console.error(err.stack);
  }
  process.exit(1);
});
