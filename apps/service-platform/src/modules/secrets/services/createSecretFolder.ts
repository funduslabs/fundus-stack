import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { nameTakenError } from "../errors/nameTakenError.ts";
import type { ICreateSecretFolderArgs } from "../interfaces/ICreateSecretFolderArgs.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { assertEntryAllowed } from "./assertEntryAllowed.ts";
import { assertSourceUsable } from "./assertSourceUsable.ts";
import { folderEventDataOf } from "./folderEventDataOf.ts";
import { newFolderPathOf } from "./newFolderPathOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { storeSecretFolder } from "./storeSecretFolder.ts";

/**
 * Creates a folder in another one and emits `platform.secret_folder.created`.
 * Needs `manage` on the folder above, from which the new one inherits every
 * right. One backed by a source needs `platform.manage_secrets` as well: it
 * opens the source to whoever gets rights on the folder.
 *
 * @param context - The context of the request.
 * @param input - The folder above and the name.
 * @returns The new folder, or why it was not created.
 */
export async function createSecretFolder(
  context: IRequestContext,
  input: ICreateSecretFolderArgs,
): Promise<IResult<ISecretFolder, IRequestError>> {
  const parent = await readPermittedFolder(context, { ...input, permission: "manage" });
  if (!parent.isOk) return parent;
  const backed = await assertSourceUsable(context, input);
  if (!backed.isOk) return backed;
  const { tenantId, id: parentId } = parent.value;
  const path = newFolderPathOf(parent.value.path, input.name);
  if (!path.isOk) return path;
  const folder = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<ISecretFolder, IRequestError>> => {
      const allowed = await assertEntryAllowed(transaction, { folderId: parentId });
      if (!allowed.isOk) return allowed;
      const stored = await storeSecretFolder(transaction, {
        id: createUuidV7(),
        parentId,
        path: path.value,
        ...backed.value,
      });
      if (stored === undefined) return err(nameTakenError("folder"));
      await emitEvent(transaction, {
        type: "platform.secret_folder.created",
        actor: principalActorOf(context),
        data: folderEventDataOf(stored),
      });
      return ok(stored);
    },
  });
  if (folder.isOk) await applyQueuedRelationships(context, { tenantId });
  return folder;
}
