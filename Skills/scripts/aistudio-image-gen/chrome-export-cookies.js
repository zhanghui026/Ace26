#!/usr/bin/env node
/**
 * Chrome Cookie Exporter via CDP
 *
 * Automatically extracts cookies from Chrome using Chrome DevTools Protocol (CDP),
 * converts them to Netscape cookies.txt format, and saves for camofox-browser use.
 *
 * Prerequisites:
 * - Chrome must be running with remote debugging enabled (--remote-debugging-port=9222)
 * - You must be logged into Google/aistudio/gemini in Chrome
 *
 * Usage:
 *   node chrome-export-cookies.js [domain-filter]
 *
 * Examples:
 *   node chrome-export-cookies.js                    # Export all google cookies
 *   node chrome-export-cookies.js aistudio.google    # Export aistudio cookies only
 *   node chrome-export-cookies.js gemini.google      # Export gemini cookies only
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const CDP_HOST = process.env.CDP_HOST || "127.0.0.1";
const CDP_PORT = parseInt(process.env.CDP_PORT || "9222", 10);
const OUTPUT_DIR = path.join(process.env.HOME, ".camofox/cookies");

function cdpRequest(path) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://${CDP_HOST}:${CDP_PORT}${path}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(data);
        }
      });
    });
    req.on("error", reject);
  });
}

async function getPages() {
  return cdpRequest("/json/list");
}

async function getWsUrl(pageId) {
  const pages = await getPages();
  const page = pages.find(
    (p) =>
      p.id === pageId ||
      p.id.startsWith(pageId) ||
      p.url.includes(pageId)
  );
  return page?.webSocketDebuggerUrl;
}

function sendCdpCommand(wsUrl, method, params = {}) {
  return new Promise((resolve, reject) => {
    const WebSocket = require("ws");
    const ws = new WebSocket(wsUrl);
    const id = Math.floor(Math.random() * 100000);

    ws.on("open", () => {
      ws.send(JSON.stringify({ id, method, params }));
    });

    ws.on("message", (data) => {
      const msg = JSON.parse(data);
      if (msg.id === id) {
        ws.close();
        if (msg.error) {
          reject(new Error(msg.error.message));
        } else {
          resolve(msg.result);
        }
      }
    });

    ws.on("error", reject);

    setTimeout(() => {
      ws.close();
      reject(new Error("CDP command timeout"));
    }, 10000);
  });
}

// Native WebSocket for Node 22+
async function sendCdpCommandNative(wsUrl, method, params = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      const ws = new WebSocket(wsUrl);
      const id = Math.floor(Math.random() * 100000);

      ws.onopen = () => {
        ws.send(JSON.stringify({ id, method, params }));
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === id) {
          ws.close();
          if (msg.error) {
            reject(new Error(msg.error.message));
          } else {
            resolve(msg.result);
          }
        }
      };

      ws.onerror = (err) => reject(err);

      setTimeout(() => {
        ws.close();
        reject(new Error("CDP command timeout"));
      }, 10000);
    } catch (err) {
      reject(err);
    }
  });
}

function toNetscapeCookies(cookies) {
  let txt = "# Netscape HTTP Cookie File\n";
  txt += "# https://curl.haxx.se/rfc/cookie_spec.html\n";
  txt += "# This is a generated file! Do not edit.\n\n";

  for (const c of cookies) {
    const domain = c.domain.startsWith(".") ? c.domain : "." + c.domain;
    const httpOnly = c.httpOnly ? "TRUE" : "FALSE";
    const secure = c.secure ? "TRUE" : "FALSE";
    const expires = c.expires > 0 ? Math.floor(c.expires) : "0";
    txt += `${domain}\t${httpOnly}\t${c.path}\t${secure}\t${expires}\t${c.name}\t${c.value}\n`;
  }

  return txt;
}

async function main() {
  const domainFilter = process.argv[2] || "google";
  const outputName = process.argv[3] || `${domainFilter.replace(/\./g, "_")}_cookies.txt`;
  const outputPath = path.join(OUTPUT_DIR, outputName);

  console.log("[chrome-export] Connecting to Chrome DevTools...");
  console.log(`[chrome-export] CDP endpoint: http://${CDP_HOST}:${CDP_PORT}`);

  // 1. List pages and find one with matching domain
  const pages = await getPages();
  console.log(`[chrome-export] Found ${pages.length} open pages`);

  let targetPage = pages.find((p) =>
    p.url.includes(domainFilter)
  );

  // Fallback: any google-related page
  if (!targetPage) {
    targetPage = pages.find((p) =>
      p.url.includes("google") || p.url.includes("aistudio")
    );
  }

  // Fallback: first page
  if (!targetPage) {
    targetPage = pages[0];
  }

  if (!targetPage) {
    throw new Error(
      "No Chrome pages found. Make sure Chrome is running with remote debugging enabled.\n" +
      "Start Chrome with: open -a 'Google Chrome' --args --remote-debugging-port=9222"
    );
  }

  console.log(`[chrome-export] Using page: ${targetPage.title} (${targetPage.url})`);

  // 2. Connect via WebSocket and get all cookies
  const wsUrl = targetPage.webSocketDebuggerUrl;
  console.log("[chrome-export] Fetching cookies via CDP...");

  let result;
  try {
    result = await sendCdpCommandNative(wsUrl, "Network.getAllCookies");
  } catch (err) {
    // Fallback for older Node.js without native WebSocket
    try {
      const ws = require("ws");
      result = await sendCdpCommand(wsUrl, "Network.getAllCookies");
    } catch (err2) {
      throw new Error(
        `Failed to connect to Chrome CDP: ${err.message}\n` +
        `Make sure Chrome is running with: --remote-debugging-port=9222`
      );
    }
  }

  const allCookies = result.cookies || [];
  console.log(`[chrome-export] Total cookies from Chrome: ${allCookies.length}`);

  // 3. Filter relevant cookies
  const relevantCookies = allCookies.filter((c) => {
    const d = c.domain.toLowerCase();
    return (
      d.includes("google.com") ||
      d.includes("aistudio.google") ||
      d.includes("gemini.google") ||
      d.includes("accounts.google")
    );
  });

  if (relevantCookies.length === 0) {
    throw new Error(
      "No Google cookies found in Chrome.\n" +
      "Make sure you are logged into Google services (aistudio.google.com or gemini.google.com)."
    );
  }

  console.log(`[chrome-export] Google-related cookies: ${relevantCookies.length}`);

  // 4. Convert and save
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const netscape = toNetscapeCookies(relevantCookies);
  fs.writeFileSync(outputPath, netscape);

  console.log(`[chrome-export] Saved: ${outputPath}`);
  console.log(`[chrome-export] Cookies: ${relevantCookies.length}`);

  // 5. Print summary
  const domains = [...new Set(relevantCookies.map((c) => c.domain))].sort();
  console.log("[chrome-export] Domains:", domains.join(", "));

  const keyCookies = ["SID", "HSID", "SSID", "APISID", "SAPISID", "__Secure-1PSID"];
  const foundKeys = keyCookies.filter((k) =>
    relevantCookies.some((c) => c.name === k)
  );
  console.log("[chrome-export] Key auth cookies:", foundKeys.join(", ") || "NONE (login may have expired)");
}

main().catch((err) => {
  console.error("[chrome-export] Error:", err.message);
  process.exit(1);
});
