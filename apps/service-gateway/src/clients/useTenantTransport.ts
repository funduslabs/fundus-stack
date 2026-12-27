import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createTenantTransport } from "../transport/createTenantTransport.ts";
import type { ITenantTransport } from "../transport/interfaces/ITenantTransport.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import { useWayOutGuards } from "./useWayOutGuards.ts";

/** The transport to the servers of tenants, behind the address guard of `gateway.wayOut`. */
export const useTenantTransport: IMemoized<ITenantTransport> = memoize(() => {
  const guards = useWayOutGuards();
  return createTenantTransport({
    config: useGatewayConfig(),
    transport: useInternalTransport(),
    logger: useLogger(),
    ...(guards.isOk ? { guard: guards.value.standard } : {}),
  });
});
