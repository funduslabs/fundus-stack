import type { ComponentProps } from "react";
import type { STATUS_INDICATOR_LEDS } from "../constants/STATUS_INDICATOR_LEDS.ts";

/** Props of {@link StatusIndicator}. */
export interface IStatusIndicatorProps extends ComponentProps<"span"> {
  /** The colour of the LED, by the state it shows; `neutral` by default. */
  readonly tone?: keyof typeof STATUS_INDICATOR_LEDS;
  /** Pulses gently, for states that are happening right now (connected, recording, syncing). */
  readonly isLive?: boolean;
  /** The size of the LED. */
  readonly size?: "sm" | "md";
}
