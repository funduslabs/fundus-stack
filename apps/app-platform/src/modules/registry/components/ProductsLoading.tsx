import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * Two placeholder cards while the products load.
 *
 * @returns The placeholders.
 */
export function ProductsLoading(): JSX.Element {
  const t = useRegistryText();
  return (
    <output className="grid gap-4 xl:grid-cols-2" aria-busy="true" aria-label={t("productsLoading")}>
      <Skeleton className="h-48" />
      <Skeleton className="h-48" />
    </output>
  );
}
