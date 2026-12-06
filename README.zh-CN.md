# Codex 空回复守卫

这是一个小型 Codex 插件，用于缓解 Codex 经过 Chat-to-Responses 协议转换层（例如 Codex++、CCSwitch、New API 或类似本地网关）时出现“无正文、无报错、会话静默结束”的问题。

它**不修复上游协议转换器**本身。插件只在生命周期结束时兜底：如果一轮停止时没有最终助手消息，或者消息短得可疑，就要求 Codex 再继续一次并给出明确正文。因为 `Stop` hook 会检查 `stop_hook_active`，所以每轮最多自动续一次，不会无限循环。

## 检测范围

`Stop` hook 会把以下情况视为可疑：

- `last_assistant_message` 是 `null`、空字符串或只有空白
- 最终正文少于 2 个字符
- 正文只是 `We`、`ok`、`nothing`、`no response`、`继续` 这类占位内容

可选的 `PostModelRequest` hook 会在某次模型请求显示输入 token 为 0、输出 token 不超过 4 时输出诊断信息。这种形态曾出现在静默空回复之前。

## 限制

Codex hook 不能读取或改写上游原始 HTTP 响应，也看不到 Chat Completions 上游的 `choices[0].finish_reason`、`content`、`reasoning_content` 字段。`PostModelRequest` 的输出只用于诊断，不能改变模型上下文或阻断请求。

请把它当作兜底缓解。真正的修复应放在网关或协议转换层：当 `content` 为空、`tool_calls` 为空，并且 `finish_reason` 为 `length` 且存在推理内容时，应重试、降低 reasoning effort、提高 `max_tokens`，或抛出明确错误。

## 要求

- Node.js 18 或更高版本
- 支持插件 hook 的 Codex 版本，需要支持 `Stop` 和 `PostModelRequest`
- 安装后需要信任插件 hook

## 从 GitHub 安装

添加插件市场：

```powershell
codex plugin marketplace add Benccol062/codex-empty-reply-guard
```

然后在 Codex 插件目录或 Codex++ 插件界面安装该插件。如果插件没有立即出现，重启 Codex 或 ChatGPT 桌面应用。

安装后运行 `/hooks` 并信任插件 hook。插件 hook 属于非托管 hook，未审查信任前会被跳过。

## 手动安装

把仓库复制到个人 Codex 插件目录：

```powershell
git clone https://github.com/Benccol062/codex-empty-reply-guard.git `
  "$env:USERPROFILE\.codex\plugins\codex-empty-reply-guard"
```

添加或更新 `~/.agents/plugins/marketplace.json`，让 `source.path` 指向该目录。重启 Codex，然后通过 `/hooks` 信任 hook。

## 测试

```powershell
node scripts/test-hooks.js
```

## 许可证

MIT
