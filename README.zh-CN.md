# Codex 空回复守护

这是一个同时支持 Codex++ 拓展和 Codex 插件的小工具，用于缓解 Codex 经过 Chat-to-Responses 协议转换层（例如 Codex++、CCSwitch、New API 或类似本地网关）时出现“无正文、无报错、会话静默结束”的问题。

守护不修复上游协议转换器本身，只在一轮结束时兜底：如果最终助手消息字段明确存在，但内容是 `null`、空字符串、纯空白，或只是 `We`、`ok`、`nothing`、`no response`、`继续` 一类占位文本，就要求 Codex 再继续一次并给出明确正文。`Stop` hook 会检查 `stop_hook_active`，因此每轮最多自动续一次，不会无限循环。

安装后，Codex++ 拓展菜单中会出现“空回复守护”入口。拓展设置中可以关闭自动续写或关闭提示。

## 检测范围

`Stop` hook 会把以下情况视为可疑：

- `last_assistant_message` 或兼容字段 `last_agent_message` 存在，但值为 `null`
- 字段是空字符串或只有空白
- 正文只是 `We`、`ok`、`okay`、`nothing`、`no response`、`继续`、`暂无回复`、`暂无内容`、`无回复`

`PostModelRequest` hook 会在请求显示输入 token 为 0 或缺失、输出 token 不超过 4 时显示一条诊断提示。该 hook 只能观察，不能改写模型请求或响应。

## 在 Codex++ 中安装

适用于 Codex++ 2.9.7 或更高版本：

1. 打开 Codex++ 管理器的“拓展”页面。
2. 在“本地拓展”中导入本仓库目录或发布包。
3. 启用“空回复守护”。
4. 打开 Codex 的 Hooks 设置，信任一次“Codex++ 拓展钩子”。
5. 新开一个 Codex 对话后生效。

如果刚更新或重启过 Codex++，当前对话里的拓展创建工具可能已经断开。此时使用管理器导入本地拓展，或新开一个对话继续。

## 作为 Codex 插件安装

添加插件市场：

```powershell
codex plugin marketplace add Benccol062/codex-empty-reply-guard
```

然后在 Codex 插件目录中安装并启用。安装后运行 `/hooks`，信任插件 hook，并新开对话。

## 限制

Codex hook 不能读取或改写上游原始 HTTP 响应，也看不到 Chat Completions 上游的 `choices[0].finish_reason`、`content`、`reasoning_content` 字段。

真正的修复应放在网关或协议转换层：当 `content` 为空、`tool_calls` 为空，并且 `finish_reason` 为 `length` 且存在推理内容时，应重试、降低 reasoning effort、提高 `max_tokens`，或抛出明确错误。

## 文件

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

## 测试

```powershell
node scripts/test-hooks.js
```

## 许可证

MIT
