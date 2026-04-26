#!/usr/bin/env node
// Convert Netscape cookies.txt → Playwright cookie objects.
// Filters by --domain (substring match on cookie's domain field).
// Usage: node netscape_to_playwright.js --in=<path> --domain=x.com,twitter.com [--out=<path>]

const fs = require("node:fs");

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  })
);

const inPath = args.in;
const domains = (args.domain || "").split(",").map((s) => s.trim()).filter(Boolean);
const outPath = args.out;
if (!inPath || !domains.length) {
  console.error("Usage: netscape_to_playwright.js --in=<path> --domain=x.com[,twitter.com] [--out=<path>]");
  process.exit(2);
}

const raw = fs.readFileSync(inPath, "utf8");
const cookies = [];
for (const line of raw.split("\n")) {
  if (!line || line.startsWith("#")) continue;
  const parts = line.split("\t");
  if (parts.length < 7) continue;
  const [domain, _flag, pathField, secureField, expiresField, name, value] = parts;
  if (!domains.some((d) => domain.endsWith(d) || domain === `.${d}`)) continue;
  const expires = Number(expiresField);
  cookies.push({
    name,
    value,
    domain,
    path: pathField || "/",
    expires: Number.isFinite(expires) && expires > 0 ? expires : -1,
    httpOnly: false,
    secure: secureField === "TRUE",
    sameSite: "Lax",
  });
}

const out = { cookies };
if (outPath) {
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.error(`wrote ${cookies.length} cookies → ${outPath}`);
} else {
  process.stdout.write(JSON.stringify(out));
}
