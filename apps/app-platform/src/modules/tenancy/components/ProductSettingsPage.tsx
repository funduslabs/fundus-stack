import { EmptyState, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { useParams } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import type { JSX } from "react";
import { ProductSettingsSkeleton } from "./ProductSettingsSkeleton.tsx";
import { NotFoundPage } from "../../../components/NotFoundPage.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useProductSettingsPages } from "../../../hooks/useProductSettingsPages.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import { ProductSettingsList } from "./ProductSettingsList.tsx";

/**
 * Product Settings (`/organization/product-settings`): the settings of
 * every product that apply to the whole organization, the plugins of
 * `platform.organization-settings.sections`. With the slug of a product
 * (`/organization/product-settings/<slug>`) the page opens at its settings;
 * a product without any is not found.
 *
 * @returns The page.
 */
export function ProductSettingsPage(): JSX.Element {
  const t = useTenancyText();
  const { modules } = useHost();
  const { slug } = useParams({ strict: false });
  const products = useProductSettingsPages();
  if (slug !== undefined && !products.some((product) => product.slug === slug)) {
    const isLoading = modules.some(({ module, status }) => module.slug === slug && status === "loading");
    return isLoading ? <ProductSettingsSkeleton /> : <NotFoundPage />;
  }
  return (
    <Page>
      <PageHeader
        title={t.fixed("productSettingsTitle")}
        description={t.fixed("productSettingsDescription")}
      />
      {products.length === 0 ? (
        <EmptyState icon={<Settings />} title={t.fixed("productSettingsEmpty")} />
      ) : (
        <ProductSettingsList products={products} slug={slug} />
      )}
    </Page>
  );
}
