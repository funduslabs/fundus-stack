import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useOrganizationProducts } from "../hooks/useOrganizationProducts.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { ProductList } from "./ProductList.tsx";

/**
 * Products (`/organization/products`): every product of the installation
 * and whether it is enabled for the organization, read-only. Operators
 * enable and disable products; the page only says which ones are not enabled.
 *
 * @returns The page.
 */
export function ProductsPage(): JSX.Element {
  const t = useRegistryText();
  const products = useOrganizationProducts();
  return (
    <Page>
      <PageHeader title={t("productsTitle")} description={t("productsDescription")} />
      <ProductList products={products} />
    </Page>
  );
}
