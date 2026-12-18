import type { ProxyConfig, ProxyOptions } from "@rsbuild/core";

/** The proxy rules of `config` as a list, so the preset's rules can be appended once. */
export function proxyList(proxy: ProxyConfig | undefined): ProxyOptions[] {
  if (proxy === undefined) return [];
  if (Array.isArray(proxy)) return proxy;
  return Object.entries(proxy).map(([context, value]) =>
    typeof value === "string" ? { pathFilter: context, target: value } : { pathFilter: context, ...value },
  );
}
