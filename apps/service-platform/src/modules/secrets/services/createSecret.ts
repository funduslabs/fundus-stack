import { createUuidV7, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateSecretArgs } from "../interfaces/ICreateSecretArgs.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { assertEntryAllowed } from "./assertEntryAllowed.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { readSealingKeys } from "./readSealingKeys.ts";
import { sealValue } from "./sealValue.ts";
import { secretEditorOf } from "./secretEditorOf.ts";
import { secretEventDataOf } from "./secretEventDataOf.ts";
import { storeSecret } from "./storeSecret.ts";

/**
 * Creates a secret in a folder and emits `platform.secret.created`. Needs
 * `write` on the folder.
 *
 * @param context - The context of the request.
 * @param input - The folder, name, value and description.
 * @returns The secret without its value, or why it was not created.
 */
export async function createSecret(
  context: IRequestContext,
  input: ICreateSecretArgs,
): Promise<IResult<ISecret, IRequestError>> {
  const folder = await readPermittedFolder(context, { ...input, permission: "write" });
  if (!folder.isOk) return folder;
  const { tenantId, id: folderId } = folder.value;
  const id = createUuidV7();
  const keys = await readSealingKeys(context, tenantId);
  if (!keys.isOk) return keys;
  const place = { tenantId, folderId, secretId: id };
  const sealed = sealValue(keys.value, { place, plaintext: input.value });
  if (!sealed.isOk) return sealed;
  const secret = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<ISecret, IRequestError>> => {
      const allowed = await assertEntryAllowed(transaction, { folderId });
      if (!allowed.isOk) return allowed;
      const stored = await storeSecret(transaction, {
        ...sealed.value,
        ...secretEditorOf(context),
        id,
        folderId,
        name: input.name,
        description: input.description ?? "",
      });
      if (!stored.isOk) return stored;
      await emitEvent(transaction, {
        type: "platform.secret.created",
        actor: principalActorOf(context),
        data: secretEventDataOf(stored.value),
      });
      return stored;
    },
  });
  if (secret.isOk) await applyQueuedRelationships(context, { tenantId });
  return secret;
}
