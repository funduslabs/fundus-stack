import { platformOrganizationSettingsSections, usePlugin } from "@fundusstack/module-sdk";
import type { JSX } from "react";
import { useProductSettingsScroll } from "../hooks/useProductSettingsScroll.ts";
import type { IProductSettingsListProps } from "../interfaces/IProductSettingsListProps.ts";
import { ProductSettingsSection } from "./ProductSettingsSection.tsx";

/**
 * The settings of every product below each other. The address follows the
 * product in view, and an address with a product scrolls to it.
 *
 * @param props The products and the one of the address.
 * @returns The list.
 */
export function ProductSettingsList({ products, slug }: IProductSettingsListProps): JSX.Element {
  const sections = usePlugin(platformOrganizationSettingsSections);
  const list = useProductSettingsScroll(slug);
  return (
    <div ref={list} data-extension-point={platformOrganizationSettingsSections.id}>
      {products.flatMap((product) =>
        sections
          .filter((section) => section.module.slug === product.slug)
          .map((section) => <ProductSettingsSection key={section.key} section={section} />),
      )}
    </div>
  );
}
