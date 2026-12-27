import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IDeleteSecretFolderGrantArgs } from "../interfaces/IDeleteSecretFolderGrantArgs.ts";
import { deleteSecretFolderGrantRow } from "../repositories/deleteSecretFolderGrantRow.ts";
import { lockGrantOfFolder } from "./lockGrantOfFolder.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { removeGrant } from "./removeGrant.ts";
import { toSecretFolderGrantResource } from "./toSecretFolderGrantResource.ts";

/**
 * Takes a right away that was given on this folder. Needs `manage` on it.
 *
 * @param context - The context of the request.
 * @param input - The ids of the folder and the grant, and `If-Match` when sent.
 * @returns Nothing, or why the right stays.
 */
export async function deleteSecretFolderGrant(
  context: IRequestContext,
  input: IDeleteSecretFolderGrantArgs,
): Promise<IResult<void, IRequestError>> {
  const { ifMatch } = input;
  const folder = await readPermittedFolder(context, { ...input, permission: "manage" });
  if (!folder.isOk) return folder;
  const { tenantId } = folder.value;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      const grant = await lockGrantOfFolder(transaction, folder.value, input);
      if (!grant.isOk) return grant;
      const currentEtag = computeEtag(toSecretFolderGrantResource(grant.value));
      const fresh = ifMatch === undefined ? ok(undefined) : checkIfMatch({ ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteSecretFolderGrantRow(transaction, input);
      await removeGrant(transaction, grant.value, principalActorOf(context));
      await reserveQueuedRelationships(transaction);
      return ok(undefined);
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}
