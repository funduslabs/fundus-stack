import { loadFundusConfig } from "@fundusstack/server-sdk/config";
import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import { platformConfigSchema } from "../schemas/platformConfigSchema.ts";

/**
 * Reads the `platform` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast when
 * it is invalid.
 *
 * @returns The configuration of the platform, or `invalid_config` when the file is missing or invalid.
 */
export function loadPlatformConfig(): IResult<IPlatformConfig, IRequestError> {
  return loadFundusConfig({ schema: platformConfigSchema, section: "platform" });
}
