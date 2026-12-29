import { EmptyState, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Boxes } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOpenModules } from "../hooks/useOpenModules.ts";
import { HomeModuleList } from "./HomeModuleList.tsx";
import { HomeWidgets } from "./HomeWidgets.tsx";
import { TourOffer } from "./TourOffer.tsx";

/**
 * The overview across all modules: per module the user can open its
 * pages, and the cards of the plugins of `platform.home.widgets`. The owner
 * of a demo is asked here once whether they want a tour.
 *
 * @returns The page.
 */
export function HomePage(): JSX.Element {
  const { i18n, session } = useHost();
  const modules = useOpenModules();
  return (
    <Page>
      <PageHeader title={i18n.t("home.title", { name: session.principal.displayName })} />
      {modules.length === 0 ? (
        <EmptyState
          icon={<Boxes />}
          title={i18n.fixed("home.noProducts")}
          description={i18n.fixed("home.noProductsDescription")}
        />
      ) : (
        <HomeModuleList modules={modules} />
      )}
      <HomeWidgets />
      <TourOffer />
    </Page>
  );
}
