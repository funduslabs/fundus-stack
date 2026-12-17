import { useLocation } from "@tanstack/react-router";
import { type JSX, useState } from "react";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import { useCurrentModule } from "../hooks/useCurrentModule.ts";
import type { IProductFocusProviderProps } from "../interfaces/IProductFocusProviderProps.ts";
import { isActivePath } from "../services/isActivePath.ts";
import { ProductFocusContext } from "./ProductFocusContext.ts";

/**
 * Which product the top bar has selected: only choosing a product in the
 * product switcher focuses it (the sidebar then shows that product alone);
 * a link, even into a product, keeps "All products". The focus ends when
 * the user leaves the product, except for the organization's area, from
 * which the sidebar leads back.
 *
 * @param props See {@link IProductFocusProviderProps}.
 * @returns The components with the focus.
 */
export function ProductFocusProvider({ children }: IProductFocusProviderProps): JSX.Element {
  const [focused, focus] = useState<string | undefined>(undefined);
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useCurrentModule();
  // Updated while rendering, so the sidebar is right on the first page outside the product.
  if (focused !== undefined && current?.slug !== focused && !isActivePath(pathname, ORGANIZATION_PATH)) {
    focus(undefined);
  }
  return <ProductFocusContext.Provider value={{ focused, focus }}>{children}</ProductFocusContext.Provider>;
}
