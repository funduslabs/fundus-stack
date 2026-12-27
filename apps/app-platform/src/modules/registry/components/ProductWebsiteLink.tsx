import { Link } from "@fundusstack/module-sdk/components";
import { ChevronRight } from "lucide-react";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IProductWebsiteLinkProps } from "../interfaces/IProductWebsiteLinkProps.ts";

/**
 * "Learn More": the product's page on the public website, in a new tab.
 *
 * @param props The product.
 * @returns The link.
 */
export function ProductWebsiteLink({ url, name }: IProductWebsiteLinkProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("productsLearnMoreAbout", { name })}
      className="mt-1.5 inline-flex items-center gap-0.5 self-start text-fg"
    >
      {t("productsLearnMore")} <ChevronRight aria-hidden="true" className="size-4" />
    </Link>
  );
}
