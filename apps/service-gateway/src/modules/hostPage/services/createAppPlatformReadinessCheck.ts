import type { ReadinessCheck } from "@fundusstack/server";
import type { GatewayConfig } from "../../../config/interfaces/GatewayConfig.ts";

/**
 * Readiness of `app-platform`: it answers the host page within the
 * readiness timeout. The gateway takes no traffic before, so `app-platform`
 * runs first in every installation.
 *
 * @param config - The configuration of the gateway.
 * @returns The check.
 */
export function createAppPlatformReadinessCheck(config: GatewayConfig): ReadinessCheck {
  return {
    name: "app-platform:connection",
    check: async () => {
      const answer = await fetch(new URL("/", config.appPlatformUrl), {
        redirect: "manual",
        signal: AbortSignal.timeout(config.durations.readinessTimeout),
      });
      await answer.body?.cancel();
      if (!answer.ok) throw new Error(`app-platform answered ${answer.status}.`);
    },
  };
}
