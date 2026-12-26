import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IMtlsFetch } from "@fundusstack/server-sdk/mtls";
import { createInternalFetch } from "../services/createInternalFetch.ts";
import { valueOrExit } from "../services/valueOrExit.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * The `fetch` of calls to the products of the installation, over mutual TLS
 * with `platform.http.tls`; TLS files that cannot be read end the process.
 */
export const useInternalFetch: IMemoized<IMtlsFetch> = memoize(() =>
  valueOrExit(createInternalFetch({ tls: usePlatformConfig().http.tls, logger: useLogger() })),
);
