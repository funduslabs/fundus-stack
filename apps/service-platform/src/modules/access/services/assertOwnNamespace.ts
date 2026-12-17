import { permissionNotHeldError } from "../../../shared/authorization/permissionNotHeldError.ts";
import type { NamespaceTypesInput } from "../interfaces/NamespaceTypesInput.ts";

/**
 * Throws `403` `permission_not_held` unless every resource type is a
 * definition of one of the namespaces (`<namespace>/…`). The definitions of
 * the platform have no namespace, so they never pass.
 */
export function assertOwnNamespace(input: NamespaceTypesInput): void {
  const foreign = input.types.find(
    (type) => !input.namespaces.some((namespace) => type.startsWith(`${namespace}/`)),
  );
  if (foreign !== undefined) {
    throw permissionNotHeldError(`You may not change or read the relationships of ${foreign}.`);
  }
}
