# Codex Empty Reply Guard

A small Codex plugin that mitigates silent empty replies when Codex is served through a Chat-to-Responses protocol conversion layer such as Codex++, CCSwitch, New API, or a similar local gateway.

This plugin does **not** fix the upstream protocol converter. It adds a lifecycle guard: when a turn stops with no final assistant message or a suspiciously short one, it asks Codex to continue once and produce an explicit final answer. It never retries more than once per turn because the `Stop` hook checks `stop_hook_active`.

## What it detects

The `Stop` hook treats these as suspicious:

- `last_assistant_message` is `null`, empty, or whitespace
- final message shorter than two characters
- placeholder-like final text such as `We`, `ok`, `nothing`, `no response`, or `继续`

The optional `PostModelRequest` hook logs a diagnostic when a model attempt reports zero input tokens and at most four output tokens, a shape seen before a silent empty reply.

## Limits

Codex hooks cannot read or rewrite the raw upstream HTTP response. They cannot see fields such as `choices[0].finish_reason`, `content`, or `reasoning_content` from the upstream Chat Completions API. `PostModelRequest` output is diagnostic only.

Use this plugin as a last-resort mitigation. The real fix belongs in the gateway or protocol conversion layer: reject, retry, or surface an error when `content` is empty, `tool_calls` is empty, and `finish_reason` is `length` with reasoning content present.

## Requirements

- Node.js 18 or newer
- A Codex version that supports plugin hooks, including `Stop` and `PostModelRequest`
- Plugin hook trust must be granted after installation

## Install from GitHub

Add the repository as a plugin marketplace:

```powershell
codex plugin marketplace add Benccol062/codex-empty-reply-guard
```

Then install the plugin using your Codex plugin catalog or Codex++ plugin UI. Restart Codex/ChatGPT desktop if the plugin does not appear immediately.

After installation, run `/hooks` and trust the plugin hooks. Hooks from plugins are non-managed hooks and are skipped until reviewed and trusted.

## Manual install

Copy the repository into your personal Codex plugins directory:

```powershell
git clone https://github.com/Benccol062/codex-empty-reply-guard.git `
  "$env:USERPROFILE\.codex\plugins\codex-empty-reply-guard"
```

Add or update `~/.agents/plugins/marketplace.json` with an entry whose `source.path` points to that directory. Restart Codex, then trust the hooks via `/hooks`.

## Files

```text
codex-empty-reply-guard/
  plugin.json
  .codex-plugin/plugin.json
  hooks/
    hooks.json
    stop.js
    post_model_request.js
  scripts/
    test-hooks.js
  .agents/plugins/marketplace.json
```

## Test

```powershell
node scripts/test-hooks.js
```

## License

MIT
