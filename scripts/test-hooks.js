#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function run(script, payload) {
  const result = spawnSync(process.execPath, [path.join(root, "hooks", script)], {
    input: JSON.stringify(payload),
    encoding: "utf8"
  });

  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

const emptyStop = run("stop.js", {
  last_assistant_message: null,
  stop_hook_active: false
});
assert.equal(JSON.parse(emptyStop).decision, "block");

const normalStop = run("stop.js", {
  last_assistant_message: "Task complete.",
  stop_hook_active: false
});
assert.equal(normalStop, "");

const alreadyRetried = run("stop.js", {
  last_assistant_message: null,
  stop_hook_active: true
});
assert.equal(alreadyRetried, "");

const diagnostic = run("post_model_request.js", {
  status: "completed",
  token_usage: { input_tokens: 0, output_tokens: 2 }
});
assert.match(JSON.parse(diagnostic).systemMessage, /suspicious model attempt/);

console.log("ok - empty-reply guard hooks passed");
