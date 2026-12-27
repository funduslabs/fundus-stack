import { Card, CardHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductCardProps } from "../interfaces/IProductCardProps.ts";
import { loadProblemOf } from "../services/loadProblemOf.ts";
import { ProductDescription } from "./ProductDescription.tsx";
import { ProductLoadProblem } from "./ProductLoadProblem.tsx";
import { ProductNote } from "./ProductNote.tsx";
import { ProductNotEnabled } from "./ProductNotEnabled.tsx";
import { ProductStateBadge } from "./ProductStateBadge.tsx";
import { ProductWebsiteLink } from "./ProductWebsiteLink.tsx";

/**
 * A product of the installation and whether it is enabled for the
 * organization: whom to ask for one that is not, a warning when the
 * console cannot load an enabled one and, for the owner and the admins,
 * the platform's reason why a product is off. Read-only: operators enable and disable products.
 *
 * @param props The product and its state.
 * @returns The card.
 */
export function ProductCard({ product, state }: IProductCardProps): JSX.Element {
  const { i18n, modules } = useHost();
  const loadProblem = loadProblemOf(product, modules);
  // Why the platform keeps the product off, for the owner and the admins.
  const reason = product.statusReason;
  const name = i18n.pick(product.name);
  return (
    <Card isNotched className="flex h-full flex-col" data-product={product.slug}>
      <CardHeader
        titleAs="h3"
        className="flex-1"
        title={name}
        description={
          product.description === "" ? undefined : <ProductDescription description={product.description} />
        }
        actions={<ProductStateBadge state={state} />}
      >
        {product.websiteUrl !== undefined && <ProductWebsiteLink url={product.websiteUrl} name={name} />}
      </CardHeader>
      {loadProblem !== undefined && <ProductLoadProblem problem={loadProblem} reason={reason} />}
      {loadProblem === undefined && reason !== undefined && <ProductNote reason={reason} />}
      {!product.isEnabled && <ProductNotEnabled name={name} />}
    </Card>
  );
}
