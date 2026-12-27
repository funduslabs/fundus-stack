import type { JSX } from "react";
import { STATUS_INDICATOR_LEDS } from "../constants/STATUS_INDICATOR_LEDS.ts";
import type { IStatusIndicatorProps } from "../interfaces/IStatusIndicatorProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A status LED with a label. The label carries the meaning; colour and pulse
 * only reinforce it, so always pass text (visually hidden with `sr-only` if
 * the LED stands alone).
 *
 * @param props See {@link IStatusIndicatorProps}.
 * @returns The LED and the label.
 */
export function StatusIndicator({
  tone = "neutral",
  isLive = false,
  size = "md",
  className,
  children,
  ...props
}: IStatusIndicatorProps): JSX.Element {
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
          STATUS_INDICATOR_LEDS[tone],
          isLive && "animate-led-pulse",
        )}
      />
      {children}
    </span>
  );
}
