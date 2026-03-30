#!/usr/bin/env node

const { spawnSync } = require("node:child_process");

const target = "/Users/zhanghui/.agents/skills/x-bookmarks-inbox/scripts/sync_x_bookmarks.js";

const result = spawnSync(process.execPath, [target, ...process.argv.slice(2)], {
  stdio: "inherit",
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
