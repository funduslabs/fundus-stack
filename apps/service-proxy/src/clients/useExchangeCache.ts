import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createExchangeCache } from "../exchange/createExchangeCache.ts";
import type { IExchangeCache } from "../exchange/interfaces/IExchangeCache.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The exchanged JWTs of credentials, in Valkey with `proxy.valkey`, else in memory. */
export const useExchangeCache: IMemoized<IExchangeCache> = memoize(() =>
  createExchangeCache({ url: useProxyConfig().valkey?.url, logger: useLogger() }),
);
