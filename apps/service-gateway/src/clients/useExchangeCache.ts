import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createExchangeCache } from "../exchange/createExchangeCache.ts";
import type { IExchangeCache } from "../exchange/interfaces/IExchangeCache.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The exchanged JWTs of credentials, in Valkey with `gateway.valkey`, else in memory. */
export const useExchangeCache: IMemoized<IExchangeCache> = memoize(() =>
  createExchangeCache({ url: useGatewayConfig().valkey?.url, logger: useLogger() }),
);
