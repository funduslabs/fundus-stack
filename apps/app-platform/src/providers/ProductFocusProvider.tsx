import { useLocation } from "@tanstack/react-router";
import { createContext, type ReactNode, useContext, useState } from "react";
import type { HostModule } from "../interfaces/hostState.ts";
import { isActivePath, ORGANIZATION_PATH, useCurrentModule } from "../hooks/useCurrentModule.ts";

interface ProductFocusValue {
  readonly focused: string | undefined;
  readonly focus: (slug: string | undefined) => void;
}

const ProductFocusContext = createContext<ProductFocusValue>({ focused: undefined, focus: () => {} });

/**
 * Which product the top bar has selected: only choosing a product in the
 * product switcher focuses it (the sidebar then shows that product alone);
 * a link, even into a product, keeps "All products". The focus ends when
 * the user leaves the product, except for the organization's area, from
 * which the sidebar leads back.
 */
export function ProductFocusProvider({ children }: { children: ReactNode }) {
  const [focused, focus] = useState<string | undefined>(undefined);
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = useCurrentModule();
  // Updated while rendering, so the sidebar is right on the first page outside the product.
  if (focused !== undefined && current?.slug !== focused && !isActivePath(pathname, ORGANIZATION_PATH)) {
    focus(undefined);
  }
  return <ProductFocusContext.Provider value={{ focused, focus }}>{children}</ProductFocusContext.Provider>;
}

/** The product the top bar has selected, if the current page is one of its pages. */
export function useFocusedProduct(): HostModule | undefined {
  const { focused } = useContext(ProductFocusContext);
  const current = useCurrentModule();
  return current !== undefined && current.slug === focused ? current : undefined;
}

/** Selects a product in the top bar, or "All products" with `undefined`. */
export function useFocusProduct(): (slug: string | undefined) => void {
  return useContext(ProductFocusContext).focus;
}
