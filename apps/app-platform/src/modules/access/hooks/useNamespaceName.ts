import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * The name of a permission namespace in the page's language: the platform,
 * a module of the tenant, else the namespace itself (`data-catalog`).
 *
 * @returns The function that names a namespace.
 */
export function useNamespaceName(): (namespace: string) => string {
  const t = useAccessText();
  const { modules } = useHost();
  return (namespace) => {
    if (namespace === "platform") return t("grantsPlatformNamespace");
    return modules.find(({ module }) => module.slug === namespace)?.module.name ?? namespace;
  };
}
