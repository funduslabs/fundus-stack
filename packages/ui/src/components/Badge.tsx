import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import type { ClassProp } from "class-variance-authority/types";

export const badgeVariants: (
  props?: {
    tone?: "success" | "neutral" | "data" | "accent" | "warning" | "danger" | "info" | null | undefined;
    dot?: boolean | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    // An outline tag with the brand's cut corner (ADR 0012); the right side leaves room for the cut.
    "notch inline-flex h-[1.375rem] w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-border bg-surface pr-2 [--notch:0.375rem]",
    "text-sm leading-4 font-medium",
    "[&_svg]:shrink-0 [&_svg:not([data-slot=badge-dot])]:size-3",
  ],
  {
    variants: {
      // Without a dot the label carries the tone; with one the dot does and the label stays neutral.
      // Neutral sits in the "well" material (sunken fill, faint hairline), so inactive states recede.
      tone: {
        neutral: "border-border-subtle bg-surface-sunken text-fg-muted",
        data: "text-data-fg",
        accent: "text-accent-fg",
        success: "text-success-fg",
        warning: "text-warning-fg",
        danger: "text-danger-fg",
        info: "text-info-fg",
      },
      dot: {
        true: "pl-1.5 text-fg",
        false: "pl-2",
      },
    },
    defaultVariants: { tone: "neutral", dot: false },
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

/**
 * How the dot of a status moves with `animated`: live or sent (`success`, `info`)
 * pings, waiting (`warning`) turns in ticks, failed (`danger`) shakes now and then.
 * The failed dot is a diamond either way; reduced motion stops the motion.
 */
const dotMotion: Partial<Record<keyof typeof dotColors, "ping" | "tick" | "shake">> = {
  success: "ping",
  info: "ping",
  warning: "tick",
  danger: "shake",
};

/** A square pixel, drawn in SVG so it stays crisp on a fractional position. */
function Pixel({ className }: { className?: string }) {
  return (
    <svg
      data-slot="badge-dot"
      viewBox="0 0 6 6"
      shapeRendering="geometricPrecision"
      className={cn("absolute inset-0 size-1.5", className)}
    >
      <rect width="6" height="6" rx="0.5" fill="currentColor" />
    </svg>
  );
}

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** Shows a coloured status dot before the label; `danger` shows a diamond. */
  dot?: boolean;
  /** Moves the dot by tone (see `dotMotion`). Off by default; use it where one status needs attention. */
  animated?: boolean;
}

/** A compact label for status, counts or categories. */
export function Badge({
  tone,
  dot = false,
  animated = false,
  className,
  children,
  ...props
}: BadgeProps): JSX.Element {
  const motion = animated ? dotMotion[tone ?? "neutral"] : undefined;
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone, dot }), className)} {...props}>
      {dot && (
        <span aria-hidden="true" className={cn("relative size-1.5 shrink-0", dotColors[tone ?? "neutral"])}>
          {motion === "ping" && <Pixel className="animate-led-ping" />}
          <Pixel
            className={cn(
              motion === "tick" && "animate-led-tick",
              tone === "danger" && "scale-90 rotate-45",
              motion === "shake" && "animate-led-shake",
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}
