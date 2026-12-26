import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { loadGatewayConfig } from "../config/loadGatewayConfig.ts";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";

/** The `gateway` section of `fundus.config.yaml`. */
export const useGatewayConfig: IMemoized<IGatewayConfig> = memoize(loadGatewayConfig);
