import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import type { ISecretBindingsResource } from "../interfaces/ISecretBindingsResource.ts";

/**
 * Binds secrets to an object of the service, one after the other, until one
 * fails. A binding that exists already (`secret_binding_exists`) is done.
 *
 * @param bindings - The bindings, for the user who saves the object.
 * @param object - The object.
 * @param references - The secrets.
 * @returns Nothing, or why a secret was not bound.
 */
export async function bindSecrets(
  bindings: ISecretBindingsResource,
  object: string,
  references: Iterable<string>,
): Promise<IResult<void, IApiError>> {
  for (const reference of references) {
    const created = await bindings.create({ reference, object });
    if (!created.isOk && created.error.code !== "secret_binding_exists") return created;
  }
  return ok(undefined);
}
