import type { IHostModuleState } from "../../../interfaces/IHostModuleState.ts";
import type { IOrganizationProduct } from "../interfaces/IOrganizationProduct.ts";
import type { IProductLoadProblem } from "../interfaces/IProductLoadProblem.ts";

/**
 * Why the console cannot load an enabled product: what the platform says
 * about it, else whether its module failed to load.
 *
 * @param product The product.
 * @param modules The modules of the console and how far the host got with each.
 * @returns The problem, or `undefined` for a product that is not enabled or loads.
 */
export function loadProblemOf(
  product: IOrganizationProduct,
  modules: readonly IHostModuleState[],
): IProductLoadProblem | undefined {
  if (!product.isEnabled) return undefined;
  if (product.status !== "available") return product.status;
  const hasFailed = modules.some(
    ({ module, status }) =>
      module.slug === product.slug && (status === "unavailable" || status === "defective"),
  );
  return hasFailed ? "failed" : undefined;
}
