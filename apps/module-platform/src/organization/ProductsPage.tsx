import { platformQueryKey, usePlatformClient } from "@funduslabs/platform-sdk/react";
import { Alert, Button, EmptyState, Page, PageHeader, Skeleton } from "@funduslabs/ui";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";
import { ProductLicenseCard } from "./ProductLicenseCard.tsx";
import { readOrganizationProducts } from "./readOrganizationProducts.ts";

/**
 * Products and licenses (`/organization/products`): every product the
 * installation offers and the organization's license of it with plan,
 * dates, seats and limits, read-only. Organizations never acquire, change
 * or cancel licenses themselves: operators give and change them.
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
      <PageHeader title={i18n.t("licenses.title")} description={i18n.t("licenses.description")} />
      {products.isPending ? (
        <output
          className="grid gap-4 md:grid-cols-2"
          aria-busy="true"
          aria-label={i18n.t("licenses.loading")}
        >
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </output>
      ) : products.isError ? (
        <Alert
          tone="danger"
          title={i18n.t("licenses.loadFailed")}
          actions={
            <Button size="sm" onClick={() => void products.refetch()}>
              {i18n.t("admin.retry")}
            </Button>
          }
        />
      ) : products.data.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title={i18n.t("licenses.noProducts")}
          description={i18n.t("licenses.noProductsDescription")}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2" aria-label={i18n.t("licenses.list")}>
          {products.data.map((product) => (
            <li key={product.slug}>
              <ProductLicenseCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
