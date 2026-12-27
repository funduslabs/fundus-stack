import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import type { ISecretObject } from "../interfaces/ISecretObject.ts";
import { endUnusedBindings } from "./endUnusedBindings.ts";
import { readOwnBindings } from "./readOwnBindings.ts";
import { readStoredReferences } from "./readStoredReferences.ts";

/**
 * Ends the bindings of an object that the stored object does not reference.
 * What is stored decides, not what a save intended: a save that reported a
 * failure may have been committed, and another save may have come first.
 *
 * @param context - What the binder shares.
 * @param target - The object.
 * @returns Nothing, or what could not be read or ended.
 */
export async function settleSecretObject(
  context: ISecretBinderContext,
  target: ISecretObject,
): Promise<IResult<void, IApiError>> {
  const { tenantId, object } = target;
  const bound = await readOwnBindings(context, tenantId, object);
  if (!bound.isOk) return bound;
  if (bound.value.length === 0) return ok(undefined);
  const references = await readStoredReferences(context, target);
  if (!references.isOk) return references;
  return endUnusedBindings(context.bindingsOf(tenantId), bound.value, references.value);
}
