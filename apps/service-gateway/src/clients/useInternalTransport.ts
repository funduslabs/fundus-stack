import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createInternalTransport } from "../transport/createInternalTransport.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The transport to the services of the installation, over mutual TLS with `gateway.tls`. */
export const useInternalTransport: IMemoized<IInternalTransport> = memoize(() =>
  createInternalTransport({ tls: useGatewayConfig().tls, logger: useLogger() }),
);
