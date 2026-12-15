import { loadFundusConfig } from "@fundusstack/config";
import type { GatewayConfig } from "./interfaces/GatewayConfig.ts";
import { gatewayConfigSchema } from "./gatewayConfigSchema.ts";

/**
 * Reads the `gateway` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast
 * when it is invalid.
 */
export function loadGatewayConfig(): GatewayConfig {
  return loadFundusConfig({ schema: gatewayConfigSchema, section: "gateway" });
}
