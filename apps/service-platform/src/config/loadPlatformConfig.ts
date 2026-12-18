import { loadFundusConfig } from "@fundusstack/config";
import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { PlatformConfig } from "../interfaces/PlatformConfig.ts";
import { platformConfigSchema } from "../schemas/platformConfigSchema.ts";

/**
 * Reads the `platform` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast when
 * it is invalid.
 */
export function loadPlatformConfig(): IResult<PlatformConfig, RequestError> {
  return loadFundusConfig({ schema: platformConfigSchema, section: "platform" });
}
