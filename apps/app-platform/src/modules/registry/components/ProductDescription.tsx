import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IProductDescriptionProps } from "../interfaces/IProductDescriptionProps.ts";

/**
 * What a product does, marked as English in another language: the
 * platform describes products in English only so far.
 *
 * @param props The description.
 * @returns The description.
 */
export function ProductDescription({ description }: IProductDescriptionProps): JSX.Element {
  const { language } = useHost().i18n;
  return <span lang={language === "en" ? undefined : "en"}>{description}</span>;
}
