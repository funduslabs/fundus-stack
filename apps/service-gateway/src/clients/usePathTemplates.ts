import { type IMemoized, memoize } from "@fundusstack/core";
import { createPathTemplates } from "../accessLog/createPathTemplates.ts";
import type { PathTemplates } from "../accessLog/interfaces/PathTemplates.ts";
import { useGatewayConfig } from "./useGatewayConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** The path templates of the operations, for the access log. */
export const usePathTemplates: IMemoized<PathTemplates> = memoize(() =>
  createPathTemplates({ config: useGatewayConfig(), logger: useLogger(), transport: useInternalTransport() }),
);
