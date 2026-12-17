import { Skeleton } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * Two placeholder cards while the products load.
 *
 * @returns The placeholders.
 */
export function ProductsLoading(): JSX.Element {
  const { i18n } = useHost();
  return (
    <output
      className="grid gap-4 xl:grid-cols-2"
      aria-busy="true"
      aria-label={i18n.t("productOverview.loading")}
    >
      <Skeleton className="h-48" />
      <Skeleton className="h-48" />
    </output>
  );
}
