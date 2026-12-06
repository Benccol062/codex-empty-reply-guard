function tokenValue(usage, names) {
  for (const name of names) {
    const value = usage?.[name];
    if (value !== null && value !== undefined) return Number(value);
  }
  return null;
}

export default async function postModelRequest(payload = {}, context = {}) {
  if (context.config?.notify === false) return null;

  const status = String(payload.status ?? "").toLowerCase();
  if (status !== "completed") return null;

  const usage = payload.token_usage ?? {};
  const inputTokens = tokenValue(usage, ["input_tokens", "prompt_tokens"]);
  const outputTokens = tokenValue(usage, ["output_tokens", "completion_tokens"]);

  if (
    outputTokens !== null &&
    outputTokens <= 4 &&
    (inputTokens === null || inputTokens === 0)
  ) {
    context.ui?.toast?.(
      "空回复守护：本次模型请求的输出 token 极少；若界面没有正文，本轮结束时会自动续写一次。",
    );
  }

  return null;
}
