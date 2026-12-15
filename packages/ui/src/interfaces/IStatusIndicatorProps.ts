import type { ComponentProps } from "react";
import type { STATUS_INDICATOR_LEDS } from "../constants/STATUS_INDICATOR_LEDS.ts";

export interface IStatusIndicatorProps extends ComponentProps<"span"> {
  readonly tone?: keyof typeof STATUS_INDICATOR_LEDS;
  /** Pulses gently, for states that are happening right now (connected, recording, syncing). */
  readonly isLive?: boolean;
  readonly size?: "sm" | "md";
}
