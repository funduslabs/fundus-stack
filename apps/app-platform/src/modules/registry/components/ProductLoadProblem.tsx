import { CardFooter } from "@fundusstack/module-sdk/components";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import { PRODUCT_LOAD_PROBLEM_TEXTS } from "../constants/PRODUCT_LOAD_PROBLEM_TEXTS.ts";
import type { IProductLoadProblemProps } from "../interfaces/IProductLoadProblemProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { ProductReasonButton } from "./ProductReasonButton.tsx";

/**
 * The warning that the console cannot load an enabled product: what
 * happened, and what can be done, together with the platform's reason behind a button when there is one.
 *
 * @param props The problem and the reason.
 * @returns The footer of the product's card.
 */
export function ProductLoadProblem({ problem, reason }: IProductLoadProblemProps): JSX.Element {
  const t = useRegistryText();
  const hint = t(PRODUCT_LOAD_PROBLEM_TEXTS[problem].hint);
  return (
    <CardFooter tone="warning" className="items-start gap-3">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="font-medium">{t("productsCannotLoadTitle")}</p>
        <p className="text-fg-muted">
          <span className="block">{t(PRODUCT_LOAD_PROBLEM_TEXTS[problem].what)}</span>
          {reason === undefined && <span className="block">{hint}</span>}
        </p>
      </div>
      {reason !== undefined && <ProductReasonButton reason={reason} hint={hint} />}
    </CardFooter>
  );
}
