import { clientNetworkOf } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IRateLimit } from "./interfaces/IRateLimit.ts";
import type { IRateLimitedCaller } from "./interfaces/IRateLimitedCaller.ts";

/**
 * The limits a request to a service counts against: per tenant and per
 * credential for a caller the gateway authenticated (an operator has no
 * tenant), per client address for every other request, of IPv6 per /64
 * network (`clientNetworkOf`). A request the gateway refuses itself counts
 * against the same limit in a counter of its own, so that nobody uses up with
 * refused requests what the others behind a shared address need. Each service, the
 * platform, a product or a customer service, has counters of its own, with
 * the limits of `rateLimits.services.<slug>` over those of `rateLimits`.
 *
 * @param config - The `rateLimits` section of the gateway.
 * @param input - The slug of the service (`platform` for the platform) and the caller.
 * @returns The limits, in the order they are reported.
 */
export function rateLimitsOf(
  config: IGatewayConfig["rateLimits"],
  input: { readonly service: string; readonly caller: IRateLimitedCaller },
): IRateLimit[] {
  const { service, caller } = input;
  const own = config.services[service];
  const limits = {
    perTenant: own?.perTenant ?? config.perTenant,
    perCredential: own?.perCredential ?? config.perCredential,
    perClient: own?.perClient ?? config.perClient,
  };
  if ("clientAddress" in caller) {
    const policy = caller.isRefused === true ? "refused" : "client";
    const network = clientNetworkOf(caller.clientAddress);
    return [{ policy, key: `${service}:${policy}:${network}`, limit: limits.perClient }];
  }
  return [
    ...(caller.tenantId === undefined
      ? []
      : [
          {
            policy: "tenant" as const,
            key: `${service}:tenant:${caller.tenantId}`,
            limit: limits.perTenant,
          },
        ]),
    {
      policy: "credential",
      key: `${service}:credential:${caller.credentialHash}`,
      limit: limits.perCredential,
    },
  ];
}
