import { loadFundusConfig } from "@fundusstack/server-sdk/config";
import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "./interfaces/IGatewayConfig.ts";
import { gatewayConfigSchema } from "./gatewayConfigSchema.ts";

/**
 * Reads the `gateway` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast
 * when it is invalid.
 *
 * @returns The validated configuration of the gateway; throws a `FundusError` when it cannot be read or is invalid.
 */
export function loadGatewayConfig(): IGatewayConfig {
  const config = loadFundusConfig({ schema: gatewayConfigSchema, section: "gateway" });
  if (!config.isOk)
    throw new FundusError(config.error.code, config.error.detail, { cause: config.error.cause });
  return config.value;
}
