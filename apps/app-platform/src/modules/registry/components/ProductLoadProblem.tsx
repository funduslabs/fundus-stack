import { CardFooter } from "@fundusstack/module-sdk/components";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import { PRODUCT_LOAD_PROBLEM_TEXTS } from "../constants/PRODUCT_LOAD_PROBLEM_TEXTS.ts";
import type { IProductLoadProblemProps } from "../interfaces/IProductLoadProblemProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The warning that the console cannot load an enabled product: what
 * happened, on its own line what can be done, and the platform's reason.
 *
 * @param props The problem and the reason.
 * @returns The footer of the product's card.
 */
export function ProductLoadProblem({ problem, reason }: IProductLoadProblemProps): JSX.Element {
  const t = useRegistryText();
  return (
    <CardFooter tone="warning" className="items-start gap-3">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">{t("productsCannotLoadTitle")}</p>
        <p className="text-fg-muted">
          <span className="block">{t(PRODUCT_LOAD_PROBLEM_TEXTS[problem].what)}</span>
          <span className="block">{t(PRODUCT_LOAD_PROBLEM_TEXTS[problem].hint)}</span>
          {reason}
        </p>
      </div>
    </CardFooter>
  );
}
