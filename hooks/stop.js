#!/usr/bin/env node
"use strict";

function readStdin() {
  return new Promise((resolve, reject) => {
    let input = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      input += chunk;
    });
    process.stdin.on("end", () => resolve(input));
    process.stdin.on("error", reject);
  });
}

function normalized(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isSuspicious(message) {
  if (!message) return true;

  // Codex normally supplies the final assistant message here. A proxy that
  // returns reasoning only often leaves this field null or near-empty.
  if (message.length < 2) return true;

  if (/^(we|ok|nothing|no response|继续)$/i.test(message)) return true;

  return false;
}

async function main() {
  const raw = await readStdin();
  let data = {};

  try {
    data = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    process.exit(0);
  }

  // stop_hook_active means this turn was already continued by a Stop hook.
  // Never loop forever.
  if (data.stop_hook_active === true) {
    process.exit(0);
  }

  const message = normalized(data.last_assistant_message);
  if (!isSuspicious(message)) {
    process.exit(0);
  }

  console.log(
    JSON.stringify({
      decision: "block",
      reason:
        "Empty-reply guard detected a silent empty or suspiciously short final reply. Continue the current task once and provide an explicit final answer. If the model returns no answer again, report that the Chat-to-Responses proxy or model gateway returned an empty reply."
    })
  );
}

main().catch(() => process.exit(0));
