import type { IReadinessCheck } from "@fundusstack/server";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";

/** Readiness of `service-platform`: it answers its own readiness check (`GET /api/platform/v1/health/ready`) within the readiness timeout, over mutual TLS with `gateway.tls`. */
export function createPlatformReadinessCheck(input: {
  readonly config: GatewayConfig;
  readonly transport: InternalTransport;
}): IReadinessCheck {
  const { config, transport } = input;
  return {
    name: "service-platform:connection",
    check: async () => {
      const answer = await transport.fetch(new URL("/api/platform/v1/health/ready", config.platformUrl), {
        signal: AbortSignal.timeout(config.durations.readinessTimeout),
      });
      await answer.body?.cancel();
      if (!answer.ok) throw new Error(`service-platform answered ${answer.status}.`);
    },
  };
}
