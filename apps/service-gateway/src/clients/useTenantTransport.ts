import { type IMemoized, memoize } from "@fundusstack/core";
import { createTenantTransport } from "../transport/createTenantTransport.ts";
import type { TenantTransport } from "../transport/interfaces/TenantTransport.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import { useWayOutGuards } from "./useWayOutGuards.ts";

/** The transport to the servers of tenants, behind the address guard of `gateway.wayOut`. */
export const useTenantTransport: IMemoized<TenantTransport> = memoize(() => {
  const guards = useWayOutGuards();
  return createTenantTransport({
    config: useGatewayConfig(),
    transport: useInternalTransport(),
    logger: useLogger(),
    ...(guards.isOk ? { guard: guards.value.standard } : {}),
  });
});
