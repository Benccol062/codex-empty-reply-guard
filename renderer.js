codexPlus.extension((ctx) => {
  ctx.registerMenuItem({
    label: "空回复守护",
    description: "检测 Chat 转 Responses 后的静默空正文，并自动要求 Codex 续写一次。",
    buttonLabel: "查看状态",
    onActivate: ({ close } = {}) => {
      const enabled = ctx.config?.retryEmpty !== false;
      ctx.toast(
        enabled
          ? "空回复守护已启用；首次使用请先在 Codex 的 Hooks 设置中信任「Codex++ 拓展钩子」。"
          : "空回复守护已安装，但自动续写当前处于关闭状态。",
        { type: enabled ? "success" : "warn" },
      );
      close?.();
    },
  });
});
