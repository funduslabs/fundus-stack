import { platformQueryKey } from "@fundusstack/platform-sdk/react";
import { useQueries } from "@tanstack/react-query";
import { platformUrlSources } from "../../../extensionPoints/platformUrlSources.ts";
import { useLanguage } from "../../../hooks/useLanguage.ts";
import { usePlugin } from "../../../hooks/usePlugin.ts";
import { usePlatform } from "../../../PlatformContext.tsx";
import { urlSourceContentSchema } from "../../../schemas/urlSourceContentSchema.ts";
import type { IUrlSource } from "../interfaces/IUrlSource.ts";

/**
 * The URL sources of the enabled modules whose addresses have loaded. One
 * that fails to load, or loads something else than addresses, is left out.
 *
 * @returns The sources, in the order of their plugins.
 */
export function useUrlSources(): readonly IUrlSource[] {
  const { fetch, tenant, principal } = usePlatform();
  const language = useLanguage();
  const plugins = usePlugin(platformUrlSources);
  const scope = { tenantId: tenant.id, principalId: principal.id };
  const results = useQueries({
    queries: plugins.map(({ key, load }) => ({
      queryKey: platformQueryKey(scope, "urlSources", key),
      queryFn: async ({ signal }: { readonly signal: AbortSignal }) => {
        const loadSource = await load();
        return urlSourceContentSchema.parse(await loadSource({ fetch, signal }));
      },
    })),
  });
  return plugins.flatMap(({ key, meta }, index) => {
    const content = results[index]?.data;
    if (content === undefined) return [];
    return {
      id: key,
      title: meta.title[language],
      isClientCertificateRequired: meta.isClientCertificateRequired ?? false,
      addresses: content.addresses,
      baseUrls: content.baseUrls ?? [],
    };
  });
}
