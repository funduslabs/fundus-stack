import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

export const badgeVariants = cva(
  [
    // Printed-label look: small caps, letter-spaced. Capitals centre exactly, so no optical nudge.
    "inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-2",
    "text-[0.6875rem] leading-4 font-semibold tracking-[0.06em] uppercase",
    "shadow-[inset_0_1px_0_0_var(--fui-highlight)] [&_svg]:shrink-0 [&_svg:not([data-slot=badge-dot])]:size-3",
  ],
  {
    variants: {
      tone: {
        neutral: "border-border bg-control key-sheen text-fg-muted shadow-raised",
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

/** Flat status dot. For a lit, live status use `StatusIndicator`. */
const dotColors = {
  neutral: "text-fg-subtle",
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
        // An SVG circle stays round even when the badge lands on a fractional pixel.
        <svg
          data-slot="badge-dot"
          aria-hidden="true"
          viewBox="0 0 6 6"
          shapeRendering="geometricPrecision"
          className={cn("size-1.5", dotColors[tone ?? "neutral"])}
        >
          <circle cx="3" cy="3" r="3" fill="currentColor" />
        </svg>
      )}
      {children}
    </span>
  );
}
