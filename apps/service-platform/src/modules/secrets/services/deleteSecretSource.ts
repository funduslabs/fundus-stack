import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ISecretSourceIfMatch } from "../interfaces/ISecretSourceIfMatch.ts";
import { deleteSecretSourceRow } from "../repositories/deleteSecretSourceRow.ts";
import { isSourceMounted } from "../repositories/isSourceMounted.ts";
import { assertUnbound } from "./assertUnbound.ts";
import { lockCurrentSource } from "./lockCurrentSource.ts";
import { permittedSourceTenantOf } from "./permittedSourceTenantOf.ts";
import { sourceEventDataOf } from "./sourceEventDataOf.ts";

/**
 * Deletes a source and emits `platform.secret_source.deleted`. Not while a
 * service uses a secret of it, which the error lists, nor while a folder is
 * backed by it.
 *
 * @param context - The context of the request.
 * @param input - The id of the source and `If-Match`.
 * @returns Nothing, or why it was not deleted.
 */
export async function deleteSecretSource(
  context: IRequestContext,
  input: ISecretSourceIfMatch,
): Promise<IResult<void, IRequestError>> {
  const tenant = await permittedSourceTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      const source = await lockCurrentSource(transaction, input);
      if (!source.isOk) return source;
      const unbound = await assertUnbound(transaction, { sourceId: input.sourceId });
      if (!unbound.isOk) return unbound;
      if (await isSourceMounted(transaction, input)) {
        return err({
          code: "secret_source_has_folders",
          detail: "Folders are backed by this source. Delete them first.",
        });
      }
      await deleteSecretSourceRow(transaction, input);
      await emitEvent(transaction, {
        type: "platform.secret_source.deleted",
        actor: principalActorOf(context),
        data: sourceEventDataOf(source.value),
      });
      return ok(undefined);
    },
  });
}
