import { loadFundusConfig } from "@fundusstack/config";
import { FundusError } from "@fundusstack/core";
import type { GatewayConfig } from "./interfaces/GatewayConfig.ts";
import { gatewayConfigSchema } from "./gatewayConfigSchema.ts";

/**
 * Reads the `gateway` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast
 * when it is invalid.
 */
export function loadGatewayConfig(): GatewayConfig {
  const config = loadFundusConfig({ schema: gatewayConfigSchema, section: "gateway" });
  if (!config.isOk)
    throw new FundusError(config.error.code, config.error.detail, { cause: config.error.cause });
  return config.value;
}
