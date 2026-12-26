import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IDeleteSecretBindingArgs } from "../interfaces/IDeleteSecretBindingArgs.ts";
import { readPermittedBinding } from "./readPermittedBinding.ts";
import { removeSecretBinding } from "./removeSecretBinding.ts";
import { toSecretBindingResource } from "./toSecretBindingResource.ts";

/**
 * Ends a binding: the service can no longer resolve the secret through it.
 * The service itself can do it, but no service that acts for it, and whoever
 * may use or manage the folder.
 *
 * @param context - The context of the request.
 * @param input - The id of the binding, and `If-Match` when sent.
 * @returns Nothing, or why the binding stays.
 */
export async function deleteSecretBinding(
  context: IRequestContext,
  input: IDeleteSecretBindingArgs,
): Promise<IResult<void, IRequestError>> {
  const { ifMatch } = input;
  const binding = await readPermittedBinding(context, { ...input, permission: "manage" });
  if (!binding.isOk) return binding;
  if (actingServiceOf(context) !== undefined && binding.value.consumer === context.principal?.id) {
    return err({
      code: "forbidden",
      detail: "Only the service itself ends its bindings, not one that acts for it.",
    });
  }
  const currentEtag = computeEtag(toSecretBindingResource(binding.value));
  const fresh = ifMatch === undefined ? ok(undefined) : checkIfMatch({ ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const { tenantId } = binding.value;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      await removeSecretBinding(transaction, binding.value, principalActorOf(context));
      await reserveQueuedRelationships(transaction);
      return ok(undefined);
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}
