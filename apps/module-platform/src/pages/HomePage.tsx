import { PLATFORM_SLOTS } from "@funduslabs/module-sdk";
import { Badge, Card, CardContent, CardHeader, EmptyState, Page, PageHeader } from "@funduslabs/ui";
import { Link } from "@tanstack/react-router";
import { Boxes } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";
import { PluginSlot } from "../slots/PluginSlot.tsx";

/**
 * The start page: the products of the tenant the user may use, the
 * unavailable ones marked, and the fills of the slot `platform.home.widgets`.
 */
export function HomePage() {
  const { i18n, session, loaded, unavailable } = useHost();
  const products = [
    ...loaded.map(({ product }) => ({ product, available: true })),
    ...unavailable.map(({ product }) => ({ product, available: false })),
  ];
  return (
    <Page>
      <PageHeader
        title={i18n.t("home.title", { name: session.principal.displayName })}
        description={i18n.t("home.description", { tenant: session.tenant.name })}
      />
      {products.length === 0 ? (
        <EmptyState
          icon={<Boxes />}
          title={i18n.t("home.noProducts")}
          description={i18n.t("home.noProductsDescription")}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={i18n.t("shell.products")}>
          {products.map(({ product, available }) => {
            const name = i18n.pick(product.name);
            return (
              <li key={product.slug} data-product={product.slug}>
                <Card className="h-full">
                  <CardHeader
                    titleAs="h2"
                    title={
                      available ? (
                        <Link to={`/${product.slug}`} aria-label={i18n.t("home.open", { product: name })}>
                          {name}
                        </Link>
                      ) : (
                        name
                      )
                    }
                    actions={
                      available ? undefined : <Badge tone="warning">{i18n.t("shell.unavailable")}</Badge>
                    }
                  />
                  {!available && (
                    <CardContent className="text-fg-muted">
                      {i18n.t("home.unavailableDescription")}
                    </CardContent>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <PluginSlot id={PLATFORM_SLOTS.homeWidgets} />
      </div>
    </Page>
  );
}
