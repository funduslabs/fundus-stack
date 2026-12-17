import { CardFooter } from "@fundusstack/ui";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductNoteProps } from "../interfaces/IProductNoteProps.ts";

/**
 * The platform's note on a product the console loads, such as that it
 * runs on its last valid manifest.
 *
 * @param props The reason.
 * @returns The footer of the product's card.
 */
export function ProductNote({ reason }: IProductNoteProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <CardFooter tone="warning" className="items-start gap-3">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">{i18n.t("productOverview.reasonTitle")}</p>
        <p className="text-fg-muted">{reason}</p>
      </div>
    </CardFooter>
  );
}
