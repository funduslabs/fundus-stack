import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";

/**
 * Readiness of `service-platform`: it answers its own readiness check (`GET /api/platform/v1/health/ready`) within the readiness timeout, over mutual TLS with `gateway.tls`.
 *
 * @param input - The configuration with the address of the platform and the readiness timeout, and the transport to it.
 * @returns The check `service-platform:connection`, which throws when the platform is not ready.
 */
export function createPlatformReadinessCheck(input: {
  readonly config: IGatewayConfig;
  readonly transport: IInternalTransport;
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
