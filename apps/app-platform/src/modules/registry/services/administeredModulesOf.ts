import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import { PRODUCTS_PAGE_MODULE } from "../constants/PRODUCTS_PAGE_MODULE.ts";
import { isCustomerModuleSlug } from "../../../services/isCustomerModuleSlug.ts";

/**
 * The modules the administration names, in its list and its warnings. Where
 * the products have a page of their own, only the customer modules: the
 * organization installed none of the others itself.
 *
 * @param states Every module the host loaded, in registration order.
 * @returns The customer modules, and those of the installation without a products page.
 */
export function administeredModulesOf(states: readonly IHostModuleState[]): readonly IHostModuleState[] {
  if (!states.some(({ module }) => module.slug === PRODUCTS_PAGE_MODULE)) return states;
  return states.filter(({ module }) => isCustomerModuleSlug(module.slug));
}
