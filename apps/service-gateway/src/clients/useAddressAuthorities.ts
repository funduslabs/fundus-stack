import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createAddressAuthorities } from "../transport/createAddressAuthorities.ts";
import { createAddressAuthorityCache } from "../transport/createAddressAuthorityCache.ts";
import type { IAddressAuthorities } from "../transport/interfaces/IAddressAuthorities.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** The certificate authorities registered for addresses of tenants, asked of `service-platform` and cached in Valkey. */
export const useAddressAuthorities: IMemoized<IAddressAuthorities> = memoize(() => {
  const config = useGatewayConfig();
  return createAddressAuthorities({
    config,
    transport: useInternalTransport(),
    cache: createAddressAuthorityCache({ url: config.valkey?.url, logger: useLogger() }),
  });
});
