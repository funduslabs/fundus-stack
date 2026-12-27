import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import type { ISettleAllSecretObjectsArgs } from "../interfaces/ISettleAllSecretObjectsArgs.ts";
import { endUnusedBindings } from "./endUnusedBindings.ts";
import { readOwnBindings } from "./readOwnBindings.ts";
import { readStoredReferences } from "./readStoredReferences.ts";

/** How old a binding must be before the sweep may end it: longer than any save takes. */
const MIN_AGE_MS = 3_600_000;

/**
 * Ends every binding of the service in a tenant whose object does not
 * reference the secret, except young ones. Bindings of declared secrets
 * belong to the admins and stay.
 *
 * @param context - What the binder shares.
 * @param input - The tenant and the age from which a binding counts.
 * @returns Nothing, or the first failure; the other objects are settled all the same.
 */
export async function settleAllSecretObjects(
  context: ISecretBinderContext,
  input: ISettleAllSecretObjectsArgs,
): Promise<IResult<void, IApiError>> {
  const { tenantId, minAgeMs = MIN_AGE_MS } = input;
  const bound = await readOwnBindings(context, tenantId);
  if (!bound.isOk) return bound;
  const byObject = bindingsByObject(bound.value, Date.now() - minAgeMs);
  let outcome: IResult<void, IApiError> = ok(undefined);
  for (const [object, bindings] of byObject) {
    const references = await readStoredReferences(context, { tenantId, object });
    const ended = references.isOk
      ? await endUnusedBindings(context.bindingsOf(tenantId), bindings, references.value)
      : references;
    if (!ended.isOk && outcome.isOk) outcome = ended;
  }
  return outcome;
}

/** The bindings created up to a time, by the object they are for. */
function bindingsByObject(
  bindings: readonly ISecretBinding[],
  createdUntil: number,
): ReadonlyMap<string, readonly ISecretBinding[]> {
  const byObject = new Map<string, readonly ISecretBinding[]>();
  for (const binding of bindings) {
    const { object, createdAt } = binding;
    if (object === null || Date.parse(createdAt) > createdUntil) continue;
    byObject.set(object, [...(byObject.get(object) ?? []), binding]);
  }
  return byObject;
}
