import { type IMemoized, memoize } from "@fundusstack/core";
import { createExchangeCache } from "../exchange/createExchangeCache.ts";
import type { ExchangeCache } from "../exchange/interfaces/ExchangeCache.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The exchanged JWTs of credentials, in Valkey with `gateway.valkey`, else in memory. */
export const useExchangeCache: IMemoized<ExchangeCache> = memoize(() =>
  createExchangeCache({ url: useGatewayConfig().valkey?.url, logger: useLogger() }),
);
