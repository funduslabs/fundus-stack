import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { Page, PageHeader } from "@fundusstack/ui";
import { useQuery } from "@tanstack/react-query";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { ProductList } from "./ProductList.tsx";
import { readOrganizationProducts } from "../services/readOrganizationProducts.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Products (`/organization/products`): every product of the installation
 * and whether it is enabled for the organization, read-only. Operators
 * enable and disable products; the page only says which ones are not enabled.
 *
 * @returns The page.
 */
export function ProductsPage(): JSX.Element {
  const t = useRegistryText();
  const { fetch } = useHost();
  const { tenantId, principalId } = usePlatformClient();
  const products = useQuery({
    queryKey: platformQueryKey({ tenantId, principalId }, "products", "organization"),
    queryFn: ({ signal }) => readOrganizationProducts(fetch, signal),
  });
  return (
    <Page>
      <PageHeader title={t("productsTitle")} description={t("productsDescription")} />
      <ProductList products={products} />
    </Page>
  );
}
