import { Alert, Button, EmptyState } from "@fundusstack/module-sdk/components";
import { Package } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { PRODUCT_STATES } from "../constants/PRODUCT_STATES.ts";
import type { IProductListProps } from "../interfaces/IProductListProps.ts";
import { productStateOf } from "../services/productStateOf.ts";
import { ProductSection } from "./ProductSection.tsx";
import { ProductsLoading } from "./ProductsLoading.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The products as cards in a section per state, or that they are loading, could not be read or
 * that the installation has none.
 *
 * @param props The read of the products.
 * @returns The list.
 */
export function ProductList({ products }: IProductListProps): JSX.Element {
  const t = useRegistryText();
  const { modules } = useHost();
  if (products.isPending) return <ProductsLoading />;
  if (products.isError) {
    const retry = (
      <Button size="sm" onClick={() => void products.refetch()}>
        {t("retry")}
      </Button>
    );
    return <Alert tone="danger" title={t("productsLoadFailed")} actions={retry} />;
  }
  if (products.data.length === 0) {
    return (
      <EmptyState icon={<Package />} title={t("productsEmpty")} description={t("productsEmptyDescription")} />
    );
  }
  return (
    <div>
      {PRODUCT_STATES.map((state) => (
        <ProductSection
          key={state.state}
          state={state}
          products={products.data.filter((product) => productStateOf(product, modules) === state.state)}
        />
      ))}
    </div>
  );
}
