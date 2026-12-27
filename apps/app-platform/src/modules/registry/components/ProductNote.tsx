import { CardFooter } from "@fundusstack/module-sdk/components";
import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import type { IProductNoteProps } from "../interfaces/IProductNoteProps.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { ProductReasonButton } from "./ProductReasonButton.tsx";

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
    <CardFooter tone="warning" className="gap-3">
      <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
      <p className="min-w-0 flex-1 font-medium">{t("productsReasonTitle")}</p>
      <ProductReasonButton reason={reason} hint={t("productsReasonDescription")} />
    </CardFooter>
  );
}
