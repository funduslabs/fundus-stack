import { type IMemoized, memoize } from "@fundusstack/core";
import { loadGatewayConfig } from "../config/loadGatewayConfig.ts";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";

/** The `gateway` section of `fundus.config.yaml`. */
export const useGatewayConfig: IMemoized<GatewayConfig> = memoize(loadGatewayConfig);
