import { useHost } from "../../host/HostContext.tsx";

/**
 * The name of a permission namespace in the page's language: the platform,
 * a product the user can use, else the namespace itself (`mcp_gateway`).
 */
export function useNamespaceName(): (namespace: string) => string {
  const { i18n, loaded, unavailable } = useHost();
  const products = [...loaded, ...unavailable].map(({ product }) => product);
  return (namespace) => {
    if (namespace === "platform") return i18n.t("orgAccess.grants.platformNamespace");
    const product = products.find((candidate) => candidate.slug.replaceAll("-", "_") === namespace);
    return product === undefined ? namespace : i18n.pick(product.name);
  };
}
