import { useContext } from "react";
import { ProductFocusContext } from "../providers/ProductFocusContext.ts";

/**
 * Selects a product in the top bar, or "All products" with `undefined`.
 *
 * @returns The function that selects.
 */
export function useFocusProduct(): (slug: string | undefined) => void {
  return useContext(ProductFocusContext).focus;
}
