import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

export const badgeVariants = cva(
  [
    // Label look: monospaced capitals, slightly spaced. Capitals centre exactly, so no optical nudge.
    "inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-2",
    "font-label text-[0.6875rem] leading-4 font-normal tracking-[0.04em] uppercase",
    "[&_svg]:shrink-0 [&_svg:not([data-slot=badge-dot])]:size-3",
  ],
  {
    variants: {
      tone: {
        neutral: "border-border bg-control text-fg-muted shadow-raised",
        data: "border-data/20 bg-data-subtle text-data-fg",
        accent: "border-accent/20 bg-accent-subtle text-accent-fg",
        success: "border-success/25 bg-success-subtle text-success-fg",
        warning: "border-warning/25 bg-warning-subtle text-warning-fg",
        danger: "border-danger/25 bg-danger-subtle text-danger-fg",
        info: "border-info/25 bg-info-subtle text-info-fg",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

/** Flat status pixel. For a lit, live status use `StatusIndicator`. */
const dotColors = {
  neutral: "text-fg-subtle",
  data: "text-data",
  accent: "text-accent",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
} as const;

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** Shows a coloured status dot before the label. */
  dot?: boolean;
}

/** A compact label for status, counts or categories. */
export function Badge({ tone, dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && (
        // A square pixel, drawn in SVG so it stays crisp on a fractional position.
        <svg
          data-slot="badge-dot"
          aria-hidden="true"
          viewBox="0 0 6 6"
          shapeRendering="geometricPrecision"
          className={cn("size-1.5", dotColors[tone ?? "neutral"])}
        >
          <rect width="6" height="6" rx="0.5" fill="currentColor" />
        </svg>
      )}
      {children}
    </span>
  );
}
