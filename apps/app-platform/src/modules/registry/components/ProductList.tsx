import { Alert, Button, EmptyState } from "@fundusstack/ui";
import { Package } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductListProps } from "../interfaces/IProductListProps.ts";
import { ProductCard } from "./ProductCard.tsx";
import { ProductsLoading } from "./ProductsLoading.tsx";

/**
 * The products as cards, or that they are loading, could not be read or
 * that the installation has none.
 *
 * @param props The read of the products.
 * @returns The list.
 */
export function ProductList({ products }: IProductListProps): JSX.Element {
  const { i18n } = useHost();
  if (products.isPending) return <ProductsLoading />;
  if (products.isError) {
    const retry = (
      <Button size="sm" onClick={() => void products.refetch()}>
        {i18n.t("admin.retry")}
      </Button>
    );
    return <Alert tone="danger" title={i18n.t("productOverview.loadFailed")} actions={retry} />;
  }
  if (products.data.length === 0) {
    return (
      <EmptyState
        icon={<Package />}
        title={i18n.t("productOverview.noProducts")}
        description={i18n.t("productOverview.noProductsDescription")}
      />
    );
  }
  return (
    <ul className="grid gap-4 xl:grid-cols-2" aria-label={i18n.t("productOverview.list")}>
      {products.data.map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
