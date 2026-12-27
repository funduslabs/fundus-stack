import { Card, CardContent, CardHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useModuleNavigation } from "../hooks/useModuleNavigation.ts";
import { HomeModulePages } from "./HomeModulePages.tsx";
import type { IHomeModuleCardProps } from "../interfaces/IHomeModuleCardProps.ts";

/**
 * The card of one module on the overview: its name, which opens it, and
 * the pages of its navigation.
 *
 * @param props The module.
 * @returns The card.
 */
export function HomeModuleCard({ module }: IHomeModuleCardProps): JSX.Element {
  const { i18n } = useHost();
  const pages = useModuleNavigation()(module.slug);
  return (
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
          <HomeModulePages module={module} pages={pages} />
        </CardContent>
      )}
    </Card>
  );
}
