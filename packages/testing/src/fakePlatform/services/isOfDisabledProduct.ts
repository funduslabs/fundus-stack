import type { ResourceTypeInput } from "../interfaces/ResourceTypeInput.ts";
import { hasEnabledProduct } from "../mappers/hasEnabledProduct.ts";

/**
 * Whether a type is one of the product's (`<namespace>/…`) while the
 * organisation has not enabled it: the platform then allows no permission
 * on such a resource, whatever the schema says.
 */
export function isOfDisabledProduct(input: ResourceTypeInput): boolean {
  return (
    input.resourceType.startsWith(`${input.state.namespace}/`) &&
    !hasEnabledProduct(input.state.tenants.get(input.tenantId))
  );
}
