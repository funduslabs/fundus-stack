/** The level on top slides: the new one on a push, the old one on a pop. */
export const SIDEBAR_STACK_ANIMATIONS = {
  push: { in: "z-1 animate-stack-push-in", out: "animate-stack-push-out" },
  pop: { in: "animate-stack-pop-in", out: "z-1 animate-stack-pop-out" },
} as const;
