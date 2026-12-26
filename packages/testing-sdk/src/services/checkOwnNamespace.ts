import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { ICheckOwnNamespaceArgs } from "../interfaces/ICheckOwnNamespaceArgs.ts";

/**
 * `403` `permission_not_held` unless every resource type is a definition
 * of the product's namespace (`<namespace>/…`).
 *
 * @param input - The product's namespace and the resource types a request names.
 * @returns Nothing when all are the product's, otherwise `permission_not_held` naming the first foreign one.
 */
export function checkOwnNamespace(input: ICheckOwnNamespaceArgs): IResult<void, IFakeError> {
  const foreign = input.types.find((type) => !type.startsWith(`${input.namespace}/`));
  if (foreign === undefined) return ok(undefined);
  return err({
    code: "permission_not_held",
    detail: `${foreign} is outside the namespace ${input.namespace}/.`,
  });
}
