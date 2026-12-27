import { loadFundusConfig } from "@fundusstack/server-sdk/config";
import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IProxyConfig } from "./interfaces/IProxyConfig.ts";
import { proxyConfigSchema } from "./proxyConfigSchema.ts";

/**
 * Reads the `proxy` section of `fundus.config.yaml` (the file named by
 * `FUNDUS_CONFIG`, else the one in the working directory) and fails fast
 * when it is invalid. A file that still names the section `gateway`, as
 * before the service was renamed, is refused with the new name.
 *
 * @returns The validated configuration of the proxy; throws a `FundusError` when it cannot be read or is invalid.
 */
export function loadProxyConfig(): IProxyConfig {
  const config = loadFundusConfig({ schema: proxyConfigSchema, section: "proxy", formerSection: "gateway" });
  if (!config.isOk)
    throw new FundusError(config.error.code, config.error.detail, { cause: config.error.cause });
  return config.value;
}
