import type { JSX } from "react";
import { BADGE_DOT_COLORS } from "../constants/BADGE_DOT_COLORS.ts";
import type { IBadgeProps } from "../interfaces/IBadgeProps.ts";
import { badgeVariants } from "../services/badgeVariants.ts";
import { cn } from "../services/cn.ts";

/**
 * How the dot of a status moves with `animated`: live or sent (`success`, `info`)
 * pings, waiting (`warning`) turns in ticks, failed (`danger`) shakes now and then.
 * The failed dot is a diamond either way; reduced motion stops the motion.
 */
const dotMotion: Partial<Record<keyof typeof BADGE_DOT_COLORS, "ping" | "tick" | "shake">> = {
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

/** A compact label for status, counts or categories. */
export function Badge({
  tone,
  hasDot = false,
  isAnimated = false,
  className,
  children,
  ...props
}: IBadgeProps): JSX.Element {
  const motion = isAnimated ? dotMotion[tone ?? "neutral"] : undefined;
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone, hasDot }), className)} {...props}>
      {hasDot && (
        <span
          aria-hidden="true"
          className={cn("relative size-1.5 shrink-0", BADGE_DOT_COLORS[tone ?? "neutral"])}
        >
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
