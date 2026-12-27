import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createPathTemplates } from "../accessLog/createPathTemplates.ts";
import type { IPathTemplates } from "../accessLog/interfaces/IPathTemplates.ts";
import { useProxyConfig } from "./useProxyConfig.ts";
import { useInternalTransport } from "./useInternalTransport.ts";
import { useLogger } from "./useLogger.ts";

/** The path templates of the operations, for the access log. */
export const usePathTemplates: IMemoized<IPathTemplates> = memoize(() =>
  createPathTemplates({ config: useProxyConfig(), logger: useLogger(), transport: useInternalTransport() }),
);
