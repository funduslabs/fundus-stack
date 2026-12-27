import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createInternalTransport } from "../transport/createInternalTransport.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The transport to the services of the installation, over mutual TLS with `proxy.tls`. */
export const useInternalTransport: IMemoized<IInternalTransport> = memoize(() =>
  createInternalTransport({ tls: useProxyConfig().tls, logger: useLogger() }),
);
