import { Card, CardContent, CardHeader } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductCardProps } from "../interfaces/IProductCardProps.ts";
import { loadProblemOf } from "../services/loadProblemOf.ts";
import { ProductDescription } from "./ProductDescription.tsx";
import { ProductEnabledBadge } from "./ProductEnabledBadge.tsx";
import { ProductLoadProblem } from "./ProductLoadProblem.tsx";
import { ProductNote } from "./ProductNote.tsx";
import { ProductStatusReason } from "./ProductStatusReason.tsx";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * A product of the installation and whether it is enabled for the
 * organization, with a warning when the console cannot load an enabled
 * product and, for the owner and the admins, the platform's reason why a
 * product is off. Read-only: operators enable and disable products.
 *
 * @param props The product.
 * @returns The card.
 */
export function ProductCard({ product }: IProductCardProps): JSX.Element {
  const t = useRegistryText();
  const { i18n, modules } = useHost();
  const loadProblem = loadProblemOf(product, modules);
  // Why the platform keeps the product off, for the owner and the admins.
  const reason =
    product.statusReason === undefined ? undefined : <ProductStatusReason reason={product.statusReason} />;
  return (
    <Card isNotched className="flex h-full flex-col" data-product={product.slug}>
      <CardHeader
        titleAs="h2"
        title={i18n.pick(product.name)}
        description={
          product.description === "" ? undefined : <ProductDescription description={product.description} />
        }
        actions={<ProductEnabledBadge isEnabled={product.isEnabled} />}
      />
      {!product.isEnabled && (
        <CardContent className="flex flex-1 flex-col gap-4">
          <p className="text-fg-muted">{t("productsNotEnabledDescription")}</p>
        </CardContent>
      )}
      {loadProblem !== undefined && <ProductLoadProblem problem={loadProblem} reason={reason} />}
      {loadProblem === undefined && reason !== undefined && <ProductNote reason={reason} />}
    </Card>
  );
}
