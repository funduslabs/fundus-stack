import type { IIsOfDisabledProductArgs } from "../interfaces/IIsOfDisabledProductArgs.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";

/**
 * Whether a type is one of the product's (`<namespace>/…`) while the
 * organisation has not enabled it: the platform then allows no permission
 * on such a resource, whatever the schema says.
 *
 * @param input - The resource type, the organisation's id and the fake platform's state.
 * @returns `true` when the type is the product's and the organisation has not enabled it.
 */
export function isOfDisabledProduct(input: IIsOfDisabledProductArgs): boolean {
  return (
    input.resourceType.startsWith(`${input.state.namespace}/`) &&
    !hasEnabledProduct(input.state.tenants.get(input.tenantId))
  );
}
