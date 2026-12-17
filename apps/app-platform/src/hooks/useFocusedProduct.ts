import { useContext } from "react";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import { ProductFocusContext } from "../providers/ProductFocusContext.ts";
import { useCurrentModule } from "./useCurrentModule.ts";

/**
 * The product the top bar has selected, if the current page is one of its pages.
 *
 * @returns The selected module, or `undefined`.
 */
export function useFocusedProduct(): IHostModule | undefined {
  const { focused } = useContext(ProductFocusContext);
  const current = useCurrentModule();
  return current !== undefined && current.slug === focused ? current : undefined;
}
