import { Progress as ProgressPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

const tones = {
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
} as const;

export interface ProgressProps extends ComponentProps<typeof ProgressPrimitive.Root> {
  tone?: keyof typeof tones;
  size?: "sm" | "md";
}

/** A determinate progress bar. Pass `value={null}` for indeterminate. Needs an accessible name. */
export function Progress({
  value,
  max = 100,
  tone = "accent",
  size = "md",
  className,
  ...props
}: ProgressProps) {
  const percent = value == null ? null : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-surface-sunken shadow-pressed",
        size === "md" ? "h-2" : "h-1",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          "h-full rounded-full bg-linear-to-b from-white/20 to-white/0 transition-[width] duration-300 ease-snappy",
          tones[tone],
          percent === null && "w-1/3 animate-shimmer",
        )}
        style={percent === null ? undefined : { width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
