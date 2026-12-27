import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import type { IProductState } from "../interfaces/IProductState.ts";
import { loadProblemOf } from "./loadProblemOf.ts";

/**
 * The state of a product: `warning` for an enabled one the console cannot load.
 *
 * @param product The product.
 * @param modules The modules of the console and how far the host got with each.
 * @returns The state.
 */
export function productStateOf(
  product: IOrganizationProduct,
  modules: readonly IHostModuleState[],
): IProductState["state"] {
  if (!product.isEnabled) return "notEnabled";
  return loadProblemOf(product, modules) === undefined ? "enabled" : "warning";
}
