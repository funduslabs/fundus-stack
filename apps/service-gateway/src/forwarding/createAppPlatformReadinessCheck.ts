import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";

/**
 * Readiness of `app-platform`: it answers its readiness check within the
 * readiness timeout. The gateway takes no traffic before, so `app-platform`
 * runs first in every installation. Over mutual TLS with `gateway.tls`.
 *
 * @param config - The configuration of the gateway.
 * @param transport - How the gateway reaches the services of the installation.
 * @returns The check.
 */
export function createAppPlatformReadinessCheck(
  config: IGatewayConfig,
  transport: IInternalTransport,
): IReadinessCheck {
  return {
    name: "app-platform:connection",
    check: async () => {
      const answer = await transport.fetch(new URL("/health/ready", config.appPlatformUrl), {
        redirect: "manual",
        signal: AbortSignal.timeout(config.durations.readinessTimeout),
      });
      await answer.body?.cancel();
      if (!answer.ok) throw new Error(`app-platform answered ${answer.status}.`);
    },
  };
}
