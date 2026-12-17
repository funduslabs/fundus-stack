import { useHost } from "../../providers/HostProvider.tsx";

/**
 * The name of a permission namespace in the page's language: the platform,
 * a module of the tenant, else the namespace itself (`mcp-gateway`).
 */
export function useNamespaceName(): (namespace: string) => string {
  const { i18n, modules } = useHost();
  return (namespace) => {
    if (namespace === "platform") return i18n.t("orgAccess.grants.platformNamespace");
    return modules.find(({ module }) => module.slug === namespace)?.module.name ?? namespace;
  };
}
