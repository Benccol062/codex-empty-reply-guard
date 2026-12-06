# Codex Empty Reply Guard

A small Codex++ extension and Codex plugin that mitigates silent empty replies when Codex is served through a Chat-to-Responses protocol conversion layer such as Codex++, CCSwitch, New API, or a similar local gateway.

The guard does not fix the upstream protocol converter. It adds a lifecycle fallback: when the final assistant-message field is present but contains `null`, empty text, whitespace, or a placeholder such as `We`, `ok`, `nothing`, `no response`, or `继续`, it asks Codex to continue once and produce an explicit final answer. It never retries more than once per turn because the `Stop` hook checks `stop_hook_active`.

The Codex++ build adds a visible “空回复守护” entry in the extension menu and exposes settings for disabling automatic continuation or notifications.

## What it detects

The `Stop` hook treats these as suspicious:

- `last_assistant_message`, or the compatible `last_agent_message` field, is present with a `null` value
- the field is empty or contains only whitespace
- the final text is only `We`, `ok`, `okay`, `nothing`, `no response`, `继续`, `暂无回复`, `暂无内容`, or `无回复`

The `PostModelRequest` hook shows a diagnostic notice when a completed request reports zero or missing input tokens and at most four output tokens. It is observational and cannot rewrite a request or response.

## Install in Codex++

For Codex++ 2.9.7 or newer:

1. Open the “Extensions” page in the Codex++ manager.
2. Import this repository folder or its release package under “Local extensions”.
3. Enable “空回复守护”.
4. Open Codex Hooks settings and trust “Codex++ 拓展钩子” once.
5. Start a new Codex conversation.

If Codex++ was updated or restarted, the extension creator tools in the current conversation may be disconnected. Use the manager’s local-extension import flow instead, or continue in a new conversation.

## Install as a Codex plugin

Add the repository as a plugin marketplace:

```powershell
codex plugin marketplace add Benccol062/codex-empty-reply-guard
```

Install and enable it from the Codex plugin catalog. Then run `/hooks`, trust the plugin hook, and start a new conversation.

## Limits

Codex hooks cannot read or rewrite the raw upstream HTTP response. They cannot see fields such as `choices[0].finish_reason`, `content`, or `reasoning_content` from the upstream Chat Completions API.

The real fix belongs in the gateway or protocol conversion layer: reject, retry, or surface an error when `content` is empty, `tool_calls` is empty, and `finish_reason` is `length` with reasoning content present.

## Files

```text
codex-empty-reply-guard/
  codexpp.json
  renderer.js
  plugin.json
  .codex-plugin/plugin.json
  hooks/
    stop.mjs
    post-model-request.mjs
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
