import { err, type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { NamespaceTypesInput } from "../interfaces/NamespaceTypesInput.ts";

/**
 * `403` `permission_not_held` unless every resource type is a definition
 * of the product's namespace (`<namespace>/…`).
 */
export function checkOwnNamespace(input: NamespaceTypesInput): IResult<void, FakeError> {
  const foreign = input.types.find((type) => !type.startsWith(`${input.namespace}/`));
  if (foreign === undefined) return ok(undefined);
  return err({
    code: "permission_not_held",
    detail: `${foreign} is outside the namespace ${input.namespace}/.`,
  });
}
