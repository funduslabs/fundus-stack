import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

const leds = {
  neutral: "[--led:var(--fui-fg-subtle)] [--led-glow:transparent]",
  data: "[--led:var(--fui-data)]",
  accent: "[--led:var(--fui-accent)]",
  success: "[--led:var(--fui-success)]",
  warning: "[--led:var(--fui-warning)]",
  danger: "[--led:var(--fui-danger)]",
  info: "[--led:var(--fui-info)]",
} as const;

export interface StatusIndicatorProps extends ComponentProps<"span"> {
  tone?: keyof typeof leds;
  /** Pulses gently, for states that are happening right now (connected, recording, syncing). */
  live?: boolean;
  size?: "sm" | "md";
}

/**
 * A status LED with a label. The label carries the meaning; colour and pulse
 * only reinforce it, so always pass text (visually hidden with `sr-only` if
 * the LED stands alone).
 */
export function StatusIndicator({
  tone = "neutral",
  live = false,
  size = "md",
  className,
  children,
  ...props
}: StatusIndicatorProps): JSX.Element {
  return (
    <span
      data-slot="status-indicator"
      className={cn("inline-flex items-center gap-2 text-base text-fg", className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "led shrink-0",
          size === "md" ? "size-2" : "size-1.5",
          leds[tone],
          live && "animate-led-pulse",
        )}
      />
      {children}
    </span>
  );
}
