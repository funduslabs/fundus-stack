import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

export const badgeVariants = cva(
  "inline-flex h-5.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-2 text-sm font-medium [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "border-border bg-surface-sunken text-fg-muted",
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

const dotColors = {
  neutral: "bg-fg-subtle",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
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
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", dotColors[tone ?? "neutral"])} />
      )}
      {children}
    </span>
  );
}
