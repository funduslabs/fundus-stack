import { platformHomeWidgets, usePlugin } from "@fundusstack/module-sdk";
import { Card, CardContent, CardHeader, EmptyState, NavigationIcon, Page, PageHeader } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { Boxes } from "lucide-react";
import { Fragment } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useModuleNavigation } from "../hooks/useModuleNavigation.ts";
import { useOpenModules } from "../hooks/useOpenModules.ts";

/**
 * The overview across all modules: per module the user can open its
 * pages, and the cards of the plugins of `platform.home.widgets`.
 */
export function HomePage() {
  const { i18n, session } = useHost();
  const modules = useOpenModules();
  const navigationOf = useModuleNavigation();
  const widgets = usePlugin(platformHomeWidgets);
  return (
    <Page>
      <PageHeader title={i18n.t("home.title", { name: session.principal.displayName })} />
      {modules.length === 0 ? (
        <EmptyState
          icon={<Boxes />}
          title={i18n.t("home.noProducts")}
          description={i18n.t("home.noProductsDescription")}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={i18n.t("shell.products")}>
          {modules.map((module) => {
            const pages = navigationOf(module.slug);
            return (
              <li key={module.slug} data-product={module.slug}>
                <Card className="h-full">
                  <CardHeader
                    titleAs="h2"
                    title={
                      <Link to={`/${module.slug}`} aria-label={i18n.t("home.open", { product: module.name })}>
                        {module.name}
                      </Link>
                    }
                  />
                  {pages.length > 0 && (
                    <CardContent>
                      <ul
                        className="-mx-2 flex flex-col"
                        aria-label={i18n.t("home.pages", { product: module.name })}
                      >
                        {pages.map((page) => (
                          <li key={page.key}>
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
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {widgets.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2" data-extension-point={platformHomeWidgets.id}>
          {widgets.map(({ key, Component }) => (
            <Fragment key={key}>
              <Component />
            </Fragment>
          ))}
        </div>
      )}
    </Page>
  );
}
