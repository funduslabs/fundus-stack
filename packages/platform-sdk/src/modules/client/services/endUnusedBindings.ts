import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import type { ISecretBindingsResource } from "../interfaces/ISecretBindingsResource.ts";

/**
 * Ends the bindings of an object whose secret it does not reference. One
 * that is already gone is done; the rest is tried after a failure.
 *
 * @param bindings - The bindings, as the service itself.
 * @param bound - The bindings of the object.
 * @param references - What the stored object references.
 * @returns Nothing, or the first failure.
 */
export async function endUnusedBindings(
  bindings: ISecretBindingsResource,
  bound: readonly ISecretBinding[],
  references: ReadonlySet<string>,
): Promise<IResult<void, IApiError>> {
  let outcome: IResult<void, IApiError> = ok(undefined);
  for (const { id, reference } of bound) {
    if (references.has(reference)) continue;
    const ended = await bindings.delete(id);
    if (!ended.isOk && ended.error.status !== 404 && outcome.isOk) outcome = ended;
  }
  return outcome;
}
