import type { JSX } from "react";
import { BADGE_DOT_COLORS } from "../constants/BADGE_DOT_COLORS.ts";
import { BADGE_DOT_MOTION } from "../constants/BADGE_DOT_MOTION.ts";
import type { IBadgeDotProps } from "../interfaces/IBadgeDotProps.ts";
import type { IBadgeProps } from "../interfaces/IBadgeProps.ts";
import type { IPixelProps } from "../interfaces/IPixelProps.ts";
import { badgeVariants } from "../services/badgeVariants.ts";
import { cn } from "../services/cn.ts";

/** A square pixel, drawn in SVG so it stays crisp on a fractional position. */
function Pixel({ className }: IPixelProps): JSX.Element {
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

/** The status dot of a `Badge`, still or moving. */
function BadgeDot({ tone, isAnimated }: IBadgeDotProps): JSX.Element {
  const motion = isAnimated ? BADGE_DOT_MOTION[tone] : "none";
  return (
    <span aria-hidden="true" className={cn("relative size-1.5 shrink-0", BADGE_DOT_COLORS[tone])}>
      {motion === "ping" && <Pixel className="animate-led-ping" />}
      <Pixel
        className={cn(
          motion === "tick" && "animate-led-tick",
          tone === "danger" && "scale-90 rotate-45",
          motion === "shake" && "animate-led-shake",
        )}
      />
    </span>
  );
}

/**
 * A compact label for status, counts or categories.
 *
 * @param props See {@link IBadgeProps}.
 * @returns The badge.
 */
export function Badge({
  tone,
  hasDot = false,
  isAnimated = false,
  className,
  children,
  ...props
}: IBadgeProps): JSX.Element {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone, hasDot }), className)} {...props}>
      {hasDot && <BadgeDot tone={tone ?? "neutral"} isAnimated={isAnimated} />}
      {children}
    </span>
  );
}
