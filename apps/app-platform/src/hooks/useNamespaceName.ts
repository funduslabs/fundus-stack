import { useHost } from "./useHost.ts";

/**
 * The name of a permission namespace in the page's language: the platform,
 * a module of the tenant, else the namespace itself (`data-catalog`).
 *
 * @returns The function that names a namespace.
 */
export function useNamespaceName(): (namespace: string) => string {
  const { modules, i18n } = useHost();
  return (namespace) => {
    if (namespace === "platform") return i18n.t("orgAccess.permissions.platform");
    return modules.find(({ module }) => module.slug === namespace)?.module.name ?? namespace;
  };
}
