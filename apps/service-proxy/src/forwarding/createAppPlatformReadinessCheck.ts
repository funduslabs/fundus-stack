import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import type { IProxyConfig } from "../config/interfaces/IProxyConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";

/**
 * Readiness of `app-platform`: it answers its readiness check within the
 * readiness timeout. The proxy takes no traffic before, so `app-platform`
 * runs first in every installation. Over mutual TLS with `proxy.tls`.
 *
 * @param config - The configuration of the proxy.
 * @param transport - How the proxy reaches the services of the installation.
 * @returns The check.
 */
export function createAppPlatformReadinessCheck(
  config: IProxyConfig,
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
