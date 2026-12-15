import type { ReadinessCheck } from "@fundusstack/server";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";

/** Readiness of `service-platform`: it answers its own readiness check within the readiness timeout. */
export function createPlatformReadinessCheck(config: GatewayConfig): ReadinessCheck {
  return {
    name: "service-platform:connection",
    check: async () => {
      const answer = await fetch(new URL("/health/ready", config.platformUrl), {
        signal: AbortSignal.timeout(config.durations.readinessTimeout),
      });
      await answer.body?.cancel();
      if (!answer.ok) throw new Error(`service-platform answered ${answer.status}.`);
    },
  };
}
