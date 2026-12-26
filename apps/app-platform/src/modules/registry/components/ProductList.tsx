import { Alert, Button, EmptyState } from "@fundusstack/module-sdk/components";
import { Package } from "lucide-react";
import type { JSX } from "react";
import type { IProductListProps } from "../interfaces/IProductListProps.ts";
import { ProductCard } from "./ProductCard.tsx";
import { ProductsLoading } from "./ProductsLoading.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The products as cards, or that they are loading, could not be read or
 * that the installation has none.
 *
 * @param props The read of the products.
 * @returns The list.
 */
export function ProductList({ products }: IProductListProps): JSX.Element {
  const t = useRegistryText();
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
    <ul className="grid gap-4 xl:grid-cols-2" aria-label={t("productsList")}>
      {products.data.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
