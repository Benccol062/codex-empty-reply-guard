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

function tokenUsage(data) {
  const usage = data.token_usage || {};
  return {
    input_tokens: usage.input_tokens ?? usage.prompt_tokens ?? null,
    output_tokens: usage.output_tokens ?? usage.completion_tokens ?? null,
    reasoning_output_tokens: usage.reasoning_output_tokens ?? null
  };
}

async function main() {
  const raw = await readStdin();
  let data = {};

  try {
    data = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    process.exit(0);
  }

  const usage = tokenUsage(data);
  const status = typeof data.status === "string" ? data.status : "unknown";

  // PostModelRequest output is diagnostic only. It cannot change the model
  // context or block a request, but the reason appears in hook diagnostics.
  if (
    status === "completed" &&
    Number(usage.input_tokens) === 0 &&
    Number(usage.output_tokens) <= 4
  ) {
    console.log(
      JSON.stringify({
        systemMessage:
          "Empty-reply guard: suspicious model attempt with zero input tokens and <=4 output tokens. This often precedes a silent empty reply."
      })
    );
  }
}

main().catch(() => process.exit(0));
