import { loadFundusConfig } from "@fundusstack/config";
import { FundusError } from "@fundusstack/core";
import type { PlatformConfig } from "../interfaces/PlatformConfig.ts";
import { platformConfigSchema } from "../schemas/platformConfigSchema.ts";

/**
 * Reads the `platform` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast when
 * it is invalid.
 */
export function loadPlatformConfig(): PlatformConfig {
  const config = loadFundusConfig({ schema: platformConfigSchema, section: "platform" });
  if (!config.isOk)
    throw new FundusError(config.error.code, config.error.detail, { cause: config.error.cause });
  return config.value;
}
