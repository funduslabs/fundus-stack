import type { ComponentProps } from "react";
import type { STATUS_INDICATOR_LEDS } from "../constants/STATUS_INDICATOR_LEDS.ts";

export interface IStatusIndicatorProps extends ComponentProps<"span"> {
  tone?: keyof typeof STATUS_INDICATOR_LEDS;
  /** Pulses gently, for states that are happening right now (connected, recording, syncing). */
  isLive?: boolean;
  size?: "sm" | "md";
}
