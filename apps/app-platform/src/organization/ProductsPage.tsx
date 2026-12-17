import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { Alert, Button, EmptyState, Page, PageHeader, Skeleton } from "@fundusstack/ui";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { useHost } from "../providers/HostProvider.tsx";
import { ProductCard } from "./ProductCard.tsx";
import { readOrganizationProducts } from "./readOrganizationProducts.ts";

/**
 * Products (`/organization/products`): every product of the installation
 * and whether it is enabled for the organization, read-only. Operators
 * enable and disable products; the page only says which ones are not enabled.
 */
export function ProductsPage() {
  const { i18n, fetch } = useHost();
  const { tenantId, principalId } = usePlatformClient();
  const products = useQuery({
    queryKey: platformQueryKey({ tenantId, principalId }, "products", "organization"),
    queryFn: ({ signal }) => readOrganizationProducts(fetch, signal),
  });

  return (
    <Page>
      <PageHeader
        title={i18n.t("productOverview.title")}
        description={i18n.t("productOverview.description")}
      />
      {products.isPending ? (
        <output
          className="grid gap-4 xl:grid-cols-2"
          aria-busy="true"
          aria-label={i18n.t("productOverview.loading")}
        >
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </output>
      ) : products.isError ? (
        <Alert
          tone="danger"
          title={i18n.t("productOverview.loadFailed")}
          actions={
            <Button size="sm" onClick={() => void products.refetch()}>
              {i18n.t("admin.retry")}
            </Button>
          }
        />
      ) : products.data.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title={i18n.t("productOverview.noProducts")}
          description={i18n.t("productOverview.noProductsDescription")}
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2" aria-label={i18n.t("productOverview.list")}>
          {products.data.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
