import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ISaveSecretObjectArgs } from "../interfaces/ISaveSecretObjectArgs.ts";
import type { ISavedSecretObject } from "../interfaces/ISavedSecretObject.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { bindSecrets } from "./bindSecrets.ts";
import { endUnusedBindings } from "./endUnusedBindings.ts";
import { readOwnBindings } from "./readOwnBindings.ts";
import { readStoredReferences } from "./readStoredReferences.ts";
import { secretReferenceOf } from "./secretReferenceOf.ts";
import { settleSecretObject } from "./settleSecretObject.ts";

/**
 * Binds the secrets of an object that are not bound to it yet, saves it and
 * settles its bindings. Binding comes first, so a stored reference always
 * has a binding; whatever fails can leave only a binding too many behind.
 *
 * @param context - What the binder shares.
 * @param input - The object, its secrets, the user and how it is saved.
 * @returns What was saved, or why nothing was.
 */
export async function saveSecretObject<TValue, TError>(
  context: ISecretBinderContext,
  input: ISaveSecretObjectArgs<TValue, TError>,
): Promise<IResult<ISavedSecretObject<TValue>, TError | IApiError>> {
  const { tenantId, object, user } = input;
  const references = new Set(input.references);
  for (const reference of references) {
    const checked = secretReferenceOf(reference);
    if (!checked.isOk) return checked;
  }
  const bound = await readOwnBindings(context, tenantId, object);
  if (!bound.isOk) return bound;
  // Only what is new: a user without `use` on a secret may still change the rest of the object.
  const missing = [...references].filter((reference) => !isBound(bound.value, reference));
  const created = await bindSecrets(context.bindingsOf(tenantId, user), object, missing);
  const saved = created.isOk ? await runSave(input) : created;
  if (!saved.isOk) {
    // The failure of the save counts; a binding that stays is ended by the next `settle` or `settleAll`.
    if (missing.length > 0) await settleSecretObject(context, input);
    return saved;
  }
  const hasSecrets = references.size > 0 || bound.value.length > 0;
  return ok({ value: saved.value, settled: hasSecrets ? await settleSaved(context, input) : ok(undefined) });
}

/** Runs the service's save; what it throws becomes an error. */
async function runSave<TValue, TError>(
  input: ISaveSecretObjectArgs<TValue, TError>,
): Promise<IResult<TValue, TError | IApiError>> {
  const run = await attempt(input.save);
  if (run.isOk) return run.value;
  return err({ ...platformError("internal", `${input.object} could not be saved.`), cause: run.error });
}

/**
 * Makes the bindings match the saved object: ends those it no longer needs,
 * and binds again what a save of the same object that failed meanwhile took away.
 */
async function settleSaved<TValue, TError>(
  context: ISecretBinderContext,
  input: ISaveSecretObjectArgs<TValue, TError>,
): Promise<IResult<void, IApiError>> {
  const { tenantId, object, user } = input;
  const bound = await readOwnBindings(context, tenantId, object);
  if (!bound.isOk) return bound;
  const stored = await readStoredReferences(context, input);
  if (!stored.isOk) return stored;
  const lost = input.references.filter(
    (reference) => stored.value.has(reference) && !isBound(bound.value, reference),
  );
  const rebound = await bindSecrets(context.bindingsOf(tenantId, user), object, new Set(lost));
  const ended = await endUnusedBindings(context.bindingsOf(tenantId), bound.value, stored.value);
  return rebound.isOk ? ended : rebound;
}

/** Whether one of the bindings is for the secret. */
function isBound(bindings: readonly ISecretBinding[], reference: string): boolean {
  return bindings.some((binding) => binding.reference === reference);
}
