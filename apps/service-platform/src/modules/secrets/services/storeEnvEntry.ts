import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { internalError } from "../../../services/internalError.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { IStoreEnvEntryArgs } from "../interfaces/IStoreEnvEntryArgs.ts";
import { findSecretById } from "../repositories/findSecretById.ts";
import { updateSecretRow } from "../repositories/updateSecretRow.ts";
import { sealValue } from "./sealValue.ts";
import { secretEditorOf } from "./secretEditorOf.ts";
import { secretEventDataOf } from "./secretEventDataOf.ts";
import { storeSecret } from "./storeSecret.ts";

/**
 * Creates the secret of one entry of a `.env` file, or replaces the value
 * of the one the folder has, with the event of either.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the import.
 * @param input - The folder, the keys, the entry and the secret it replaces.
 * @returns The secret, or why it was not stored.
 */
export async function storeEnvEntry(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IStoreEnvEntryArgs,
): Promise<IResult<ISecret, IRequestError>> {
  const { folder, keys, entry, existing } = input;
  const id = existing?.id ?? createUuidV7();
  const place = { tenantId: folder.tenantId, folderId: folder.id, secretId: id };
  const sealed = sealValue(keys, { place, plaintext: entry.value });
  if (!sealed.isOk) return sealed;
  const editor = secretEditorOf(context);
  if (existing === undefined) {
    const created = await storeSecret(transaction, {
      ...sealed.value,
      ...editor,
      id,
      folderId: folder.id,
      name: entry.name,
    });
    if (created.isOk) await emitChange(context, transaction, { secret: created.value, isNew: true });
    return created;
  }
  await updateSecretRow(transaction, { secretId: id, changes: sealed.value, editor });
  const secret = await findSecretById(transaction, { secretId: id });
  if (secret === undefined) return err(internalError("The replaced secret was not found."));
  await emitChange(context, transaction, { secret, isNew: false });
  return ok(secret);
}

/** Emits the event of a created or replaced secret. */
async function emitChange(
  context: IRequestContext,
  transaction: ITenantTransaction,
  change: { readonly secret: ISecret; readonly isNew: boolean },
): Promise<void> {
  const data = secretEventDataOf(change.secret);
  const actor = principalActorOf(context);
  if (change.isNew) await emitEvent(transaction, { type: "platform.secret.created", actor, data });
  else {
    const changed = ["value"];
    await emitEvent(transaction, { type: "platform.secret.updated", actor, data: { ...data, changed } });
  }
}
