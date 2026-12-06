#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const root = path.resolve(__dirname, "..");

function run(script, payload) {
  const result = spawnSync(process.execPath, [path.join(root, "hooks", script)], {
    input: JSON.stringify(payload),
    encoding: "utf8"
  });

  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

async function importHook(name) {
  return import(pathToFileURL(path.join(root, "hooks", name)).href);
}

async function main() {
  const emptyStop = run("stop.js", {
    last_assistant_message: null,
    stop_hook_active: false,
  });
  assert.equal(JSON.parse(emptyStop).decision, "block");

  const normalStop = run("stop.js", {
    last_assistant_message: "Task complete.",
    stop_hook_active: false,
  });
  assert.equal(normalStop, "");

  const alreadyRetried = run("stop.js", {
    last_assistant_message: null,
    stop_hook_active: true,
  });
  assert.equal(alreadyRetried, "");

  const legacyAlias = run("stop.js", {
    last_agent_message: null,
    stop_hook_active: false,
  });
  assert.equal(JSON.parse(legacyAlias).decision, "block");

  const diagnostic = run("post_model_request.js", {
    status: "completed",
    token_usage: { input_tokens: 0, output_tokens: 2 },
  });
  assert.match(JSON.parse(diagnostic).systemMessage, /suspicious model attempt/);

  const { default: codexppStop } = await importHook("stop.mjs");
  const { default: codexppPostModelRequest } = await importHook(
    "post-model-request.mjs",
  );

  const toasts = [];
  const context = {
    config: { retryEmpty: true, notify: true },
    ui: { toast: (message) => toasts.push(message) },
  };

  const emptyResult = await codexppStop(
    { last_assistant_message: "   ", stop_hook_active: false },
    context,
  );
  assert.equal(emptyResult.decision, "block");
  assert.match(emptyResult.reason, /没有有效最终正文/);
  assert.equal(toasts.length, 1);

  const placeholderResult = await codexppStop(
    { last_assistant_message: "no response", stop_hook_active: false },
    context,
  );
  assert.equal(placeholderResult.decision, "block");

  const normalResult = await codexppStop(
    { last_assistant_message: "已完成。", stop_hook_active: false },
    context,
  );
  assert.equal(normalResult, null);

  const missingFieldResult = await codexppStop(
    { stop_hook_active: false },
    context,
  );
  assert.equal(missingFieldResult, null);

  const retriedResult = await codexppStop(
    { last_assistant_message: null, stop_hook_active: true },
    context,
  );
  assert.equal(retriedResult, null);

  const disabledResult = await codexppStop(
    { last_assistant_message: null, stop_hook_active: false },
    { ...context, config: { retryEmpty: false, notify: true } },
  );
  assert.equal(disabledResult, null);

  const diagnosticResult = await codexppPostModelRequest(
    {
      status: "completed",
      token_usage: { input_tokens: 0, output_tokens: 2 },
    },
    context,
  );
  assert.equal(diagnosticResult, null);
  assert.match(toasts.at(-1), /输出 token 极少/);

  const manifest = require(path.join(root, "codexpp.json"));
  assert.equal(manifest.id, "codex-empty-reply-guard");
  assert.equal(manifest.engines.codexpp, 1);
  assert.equal(manifest.hooks.Stop[0].script, "hooks/stop.mjs");
  assert.equal(
    manifest.hooks.PostModelRequest[0].script,
    "hooks/post-model-request.mjs",
  );

  console.log("ok - Codex and Codex++ empty-reply guard hooks passed");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
