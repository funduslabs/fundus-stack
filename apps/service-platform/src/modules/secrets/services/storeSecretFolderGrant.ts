import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateSecretFolderGrantArgs } from "../interfaces/ICreateSecretFolderGrantArgs.ts";
import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";
import { insertSecretFolderGrant } from "../repositories/insertSecretFolderGrant.ts";
import { grantEventDataOf } from "./grantEventDataOf.ts";
import { toGrantRelationship } from "./toGrantRelationship.ts";

/**
 * Stores a right, queues its relationship, reserved for the caller, and
 * emits `platform.secret_folder.grant_created`.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the tenant.
 * @param input - The right, the folder and the principal.
 * @returns The grant, or `409` when the principal has it already.
 */
export async function storeSecretFolderGrant(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateSecretFolderGrantArgs,
): Promise<IResult<ISecretFolderGrant, IRequestError>> {
  const grant = await insertSecretFolderGrant(transaction, {
    ...input.subject,
    id: createUuidV7(),
    folderId: input.folderId,
    right: input.right,
    shouldIncludeSubteams: input.shouldIncludeSubteams,
  });
  if (grant === undefined) {
    return err({
      code: "secret_folder_grant_exists",
      detail: "The principal was already given this right on this folder.",
    });
  }
  await enqueueRelationshipWrite(transaction, {
    updates: [{ operation: "touch", relationship: toGrantRelationship(grant) }],
  });
  await reserveQueuedRelationships(transaction);
  await emitEvent(transaction, {
    type: "platform.secret_folder.grant_created",
    actor: principalActorOf(context),
    data: grantEventDataOf(grant),
  });
  return ok(grant);
}
