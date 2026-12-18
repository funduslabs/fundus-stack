import { type IMemoized, memoize } from "@fundusstack/core";
import { createTenantTransport } from "../transport/createTenantTransport.ts";
import type { TenantTransport } from "../transport/interfaces/TenantTransport.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";
import { useWayOutGuard } from "./useWayOutGuard.ts";

/** The transport to the servers of tenants, behind the address guard of `gateway.wayOut`. */
export const useTenantTransport: IMemoized<TenantTransport> = memoize(() => {
  const guard = useWayOutGuard();
  return createTenantTransport({
    config: useGatewayConfig(),
    transport: useInternalTransport(),
    logger: useLogger(),
    ...(guard.isOk && guard.value !== undefined ? { guard: guard.value } : {}),
  });
});
