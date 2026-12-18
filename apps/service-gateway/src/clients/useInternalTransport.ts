import { type IMemoized, memoize } from "@fundusstack/core";
import { createInternalTransport } from "../transport/createInternalTransport.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useLogger } from "./useLogger.ts";

/** The transport to the services of the installation, over mutual TLS with `gateway.tls`. */
export const useInternalTransport: IMemoized<InternalTransport> = memoize(() =>
  createInternalTransport({ tls: useGatewayConfig().tls, logger: useLogger() }),
);
