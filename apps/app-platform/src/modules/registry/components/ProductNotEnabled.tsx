import { Button, CardFooter } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { SUPPORT_PATH } from "../../../constants/SUPPORT_PATH.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IProductNotEnabledProps } from "../interfaces/IProductNotEnabledProps.ts";

/**
 * The invitation to get a product the organization does not have yet, with the way to the support.
 *
 * @param props The product.
 * @returns The footer of the product's card.
 */
export function ProductNotEnabled({ name }: IProductNotEnabledProps): JSX.Element {
  const t = useRegistryText();
  return (
    <CardFooter className="justify-between gap-4">
      <p className="text-fg-muted">{t("productsNotEnabledDescription", { name })}</p>
      <Button asChild size="sm" className="shrink-0">
        <Link to={SUPPORT_PATH}>{t("productsContact")}</Link>
      </Button>
    </CardFooter>
  );
}
