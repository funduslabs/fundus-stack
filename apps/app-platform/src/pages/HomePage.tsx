import { PLATFORM_SLOTS } from "@fundusstack/module-sdk";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  NavigationIcon,
  Page,
  PageHeader,
} from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { Boxes } from "lucide-react";
import { useHost } from "../host/HostContext.tsx";
import { PluginSlot } from "../slots/PluginSlot.tsx";

/**
 * The overview across all products: per product the user may use its
 * pages, the unavailable ones marked, and the fills of the slot
 * `platform.home.widgets`.
 */
export function HomePage() {
  const { i18n, session, loaded, unavailable } = useHost();
  const products = [
    ...loaded.map(({ product }) => ({ product, available: true })),
    ...unavailable.map(({ product }) => ({ product, available: false })),
  ];
  return (
    <Page>
      <PageHeader title={i18n.t("home.title", { name: session.principal.displayName })} />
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
            const pages = product.navigation.flatMap((entry) => [entry, ...entry.children]);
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
                  {!available ? (
                    <CardContent className="text-fg-muted">
                      {i18n.t("home.unavailableDescription")}
                    </CardContent>
                  ) : (
                    pages.length > 0 && (
                      <CardContent>
                        <ul
                          className="-mx-2 flex flex-col"
                          aria-label={i18n.t("home.pages", { product: name })}
                        >
                          {pages.map((page) => (
                            <li key={page.path}>
                              <Link
                                to={page.path}
                                className="flex h-8 items-center gap-2.5 rounded-md px-2 text-fg-muted transition-[background-color,color,scale] duration-100 hover:bg-hover hover:text-fg active:scale-[0.99] active:bg-active focus-ring [&_svg]:size-4"
                              >
                                <NavigationIcon name={page.icon} />
                                {i18n.pick(page.label)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    )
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
