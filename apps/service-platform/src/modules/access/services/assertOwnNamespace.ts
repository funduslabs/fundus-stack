import { type IResult, err, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import type { IAssertOwnNamespaceArgs } from "../interfaces/IAssertOwnNamespaceArgs.ts";

/**
 * Refuses with `403` `permission_not_held` unless every resource type is a
 * definition of one of the namespaces (`<namespace>/…`). The definitions of
 * the platform have no namespace, so they never pass.
 *
 * @param input - The namespaces of the caller and the resource types.
 * @returns Nothing, or the refusal.
 */
export function assertOwnNamespace(input: IAssertOwnNamespaceArgs): IResult<void, IRequestError> {
  const foreign = input.types.find(
    (type) => !input.namespaces.some((namespace) => type.startsWith(`${namespace}/`)),
  );
  if (foreign === undefined) return ok(undefined);
  return err(permissionNotHeldError(`You may not change or read the relationships of ${foreign}.`));
}
