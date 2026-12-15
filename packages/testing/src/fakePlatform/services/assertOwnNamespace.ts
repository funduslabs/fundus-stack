import { FundusError } from "@fundusstack/core";
import type { NamespaceTypesInput } from "../interfaces/NamespaceTypesInput.ts";

/**
 * Throws `403` `permission_not_held` unless every resource type is a
 * definition of the product's namespace (`<namespace>/…`).
 */
export function assertOwnNamespace(input: NamespaceTypesInput): void {
  const foreign = input.types.find((type) => !type.startsWith(`${input.namespace}/`));
  if (foreign !== undefined) {
    throw new FundusError("permission_not_held", `${foreign} is outside the namespace ${input.namespace}/.`, {
      status: 403,
    });
  }
}
