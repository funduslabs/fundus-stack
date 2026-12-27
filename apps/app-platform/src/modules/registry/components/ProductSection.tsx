import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IProductSectionProps } from "../interfaces/IProductSectionProps.ts";
import { ProductCard } from "./ProductCard.tsx";

/**
 * The products in the same state, as cards below its heading.
 *
 * @param props The state and its products.
 * @returns The section; nothing when no product is in the state.
 */
export function ProductSection({ state, products }: IProductSectionProps): JSX.Element | null {
  const t = useRegistryText();
  if (products.length === 0) return null;
  const title = t(state.title);
  return (
    <PageSection title={title} className="border-t-0! pt-0 pb-10 last:pb-0">
      <ul className="grid gap-4 xl:grid-cols-2" aria-label={title}>
        {products.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} state={state} />
          </li>
        ))}
      </ul>
    </PageSection>
  );
}
