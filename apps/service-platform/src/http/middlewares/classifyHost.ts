import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { RequestHost } from "./interfaces/RequestHost.ts";

/**
 * Classifies a request host by `tenancy.mode`: in `single` mode the host of
 * `baseUrl` is the base and the tenant host; in `multi` mode `baseDomain`
 * is the base host and `<slug>.<baseDomain>` a tenant host.
 */
export function classifyHost(config: PlatformConfig, hostname: string): RequestHost {
  const host = hostname.toLowerCase();
  if (config.tenancy.mode === "single") {
    return host === new URL(config.baseUrl).hostname ? { kind: "single" } : { kind: "unknown" };
  }
  const baseDomain = config.baseDomain ?? "";
  if (host === baseDomain) return { kind: "base" };
  const suffix = `.${baseDomain}`;
  const slug = host.endsWith(suffix) ? host.slice(0, -suffix.length) : "";
  return slug !== "" && !slug.includes(".") ? { kind: "tenant", slug } : { kind: "unknown" };
}
