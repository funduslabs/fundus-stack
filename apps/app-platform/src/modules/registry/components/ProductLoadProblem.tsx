import { CardFooter } from "@fundusstack/ui";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductLoadProblemProps } from "../interfaces/IProductLoadProblemProps.ts";

/**
 * The warning that the console cannot load an enabled product: what
 * happened, on its own line what can be done, and the platform's reason.
 *
 * @param props The problem and the reason.
 * @returns The footer of the product's card.
 */
export function ProductLoadProblem({ problem, reason }: IProductLoadProblemProps): JSX.Element {
  const { i18n } = useHost();
  const hint =
    problem === "incompatible"
      ? "productOverview.cannotLoad.updateHint"
      : "productOverview.cannotLoad.retryHint";
  return (
    <CardFooter tone="warning" className="items-start gap-3">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">{i18n.t("productOverview.cannotLoad.title")}</p>
        <p className="text-fg-muted">
          <span className="block">{i18n.t(`productOverview.cannotLoad.${problem}`)}</span>
          <span className="block">{i18n.t(hint)}</span>
          {reason}
        </p>
      </div>
    </CardFooter>
  );
}
