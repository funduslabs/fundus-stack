import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { attempt } from "../../core/services/attempt.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";
import type { ISecretBinderContext } from "../interfaces/ISecretBinderContext.ts";
import type { ISecretObject } from "../interfaces/ISecretObject.ts";

/**
 * The secrets the stored object references now, as the service reads them.
 *
 * @param context - What the binder shares.
 * @param target - The object.
 * @returns The references, or `internal` when the service could not read them.
 */
export async function readStoredReferences(
  context: ISecretBinderContext,
  target: ISecretObject,
): Promise<IResult<ReadonlySet<string>, IApiError>> {
  const { tenantId, object } = target;
  const run = await attempt(() => context.input.readReferences({ tenantId, object }));
  const references = run.isOk ? run.value : run;
  if (references.isOk) return ok(new Set(references.value));
  return err({
    ...platformError("internal", `The secrets that ${object} references could not be read.`),
    cause: references.error,
  });
}
