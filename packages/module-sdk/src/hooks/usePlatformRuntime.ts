import { FundusError } from "@fundusstack/platform-sdk/core";
import { useContext } from "react";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import { PlatformRuntimeContext } from "../providers/PlatformRuntimeContext.ts";

/**
 * The event bus and the preferences of the page.
 * @returns The runtime of the nearest `PlatformRuntimeProvider`.
 */
export function usePlatformRuntime(): IPlatformRuntime {
  const runtime = useContext(PlatformRuntimeContext);
  if (runtime === undefined) {
    throw new FundusError(
      "internal",
      "The event bus, the language, the theme and the demo mode need the platform: render the component in the host or in a TestPlatformProvider.",
    );
  }
  return runtime;
}
