import type { ProxyConfig, ProxyOptions } from "@rsbuild/core";

/**
 * The proxy rules of `config` as a list, so the preset's rules can be appended once.
 *
 * @param proxy - The `server.proxy` setting: a list, a map of path to target or rule, or absent.
 * @returns One rule per entry with `pathFilter` set, or an empty list when no proxy is set.
 */
export function proxyList(proxy: ProxyConfig | undefined): ProxyOptions[] {
  if (proxy === undefined) return [];
  if (Array.isArray(proxy)) return proxy;
  return Object.entries(proxy).map(([context, value]) =>
    typeof value === "string" ? { pathFilter: context, target: value } : { pathFilter: context, ...value },
  );
}
