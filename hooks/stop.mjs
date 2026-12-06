const PLACEHOLDER_REPLY =
  /^(?:we|ok|okay|nothing|no response|继续|暂无回复|暂无内容|无回复)$/i;

function normalized(value) {
  return typeof value === "string" ? value.trim() : "";
}

function finalMessageFrom(payload) {
  for (const key of ["last_assistant_message", "last_agent_message"]) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      return { present: true, value: payload[key] };
    }
  }

  return { present: false, value: null };
}

function isSuspicious(message) {
  return message.length === 0 || PLACEHOLDER_REPLY.test(message);
}

export default async function stop(payload = {}, context = {}) {
  if (payload.stop_hook_active === true) return null;
  if (context.config?.retryEmpty === false) return null;

  const candidate = finalMessageFrom(payload);
  if (!candidate.present) return null;

  const message = normalized(candidate.value);
  if (!isSuspicious(message)) return null;

  if (context.config?.notify !== false) {
    context.ui?.toast?.("空回复守护：检测到静默空正文，正在自动续写一次。");
  }

  return {
    decision: "block",
    reason:
      "空回复守护检测到上一轮没有有效最终正文。请继续当前任务，不要重复已经完成的工作，不要调用工具，直接给出明确、可核验的最终答复。如果仍然无法生成正文，请明确说明 Chat-to-Responses 协议转换层返回了空回复。",
  };
}
