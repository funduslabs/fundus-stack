import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IDeleteSecretFolderArgs } from "../interfaces/IDeleteSecretFolderArgs.ts";
import { deleteSecretFolderRow } from "../repositories/deleteSecretFolderRow.ts";
import { findSecretFolderById } from "../repositories/findSecretFolderById.ts";
import { lockSecretEntries } from "../repositories/lockSecretEntries.ts";
import { assertFolderDeletable } from "./assertFolderDeletable.ts";
import { folderEventDataOf } from "./folderEventDataOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { toSecretFolderResource } from "./toSecretFolderResource.ts";

/**
 * Deletes an empty folder with the rights given on it and emits
 * `platform.secret_folder.deleted`. Needs `manage` on it.
 *
 * @param context - The context of the request.
 * @param input - The id of the folder and `If-Match`.
 * @returns Nothing, or why it was not deleted.
 */
export async function deleteSecretFolder(
  context: IRequestContext,
  input: IDeleteSecretFolderArgs,
): Promise<IResult<void, IRequestError>> {
  const permitted = await readPermittedFolder(context, { ...input, permission: "manage" });
  if (!permitted.isOk) return permitted;
  const { tenantId } = permitted.value;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      await lockSecretEntries(transaction);
      const folder = await findSecretFolderById(transaction, input);
      if (folder === undefined) return err(notFoundError("The folder"));
      const currentEtag = computeEtag(toSecretFolderResource(folder));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      const deletable = await assertFolderDeletable(transaction, folder);
      if (!deletable.isOk) return deletable;
      await deleteSecretFolderRow(transaction, input);
      await enqueueRelationshipDelete(transaction, {
        filter: { resourceType: "secrets/folder", resourceId: folder.id },
      });
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, {
        type: "platform.secret_folder.deleted",
        actor: principalActorOf(context),
        data: folderEventDataOf(folder),
      });
      return ok(undefined);
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}
