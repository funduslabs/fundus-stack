import { CardFooter } from "@fundusstack/module-sdk/components";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import type { IProductNoteProps } from "../interfaces/IProductNoteProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The platform's note on a product the console loads, such as that it
 * runs on its last valid manifest.
 *
 * @param props The reason.
 * @returns The footer of the product's card.
 */
export function ProductNote({ reason }: IProductNoteProps): JSX.Element {
  const t = useRegistryText();
  return (
    <CardFooter tone="warning" className="items-start gap-3">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">{t("productsReasonTitle")}</p>
        <p className="text-fg-muted">{reason}</p>
      </div>
    </CardFooter>
  );
}
