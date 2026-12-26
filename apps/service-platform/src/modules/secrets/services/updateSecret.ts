import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import type { ISecretChanges } from "../interfaces/ISecretChanges.ts";
import type { IUpdateSecretArgs } from "../interfaces/IUpdateSecretArgs.ts";
import { findSecretById } from "../repositories/findSecretById.ts";
import { updateSecretRow } from "../repositories/updateSecretRow.ts";
import { lockCurrentSecret } from "./lockCurrentSecret.ts";
import { readPermittedSecret } from "./readPermittedSecret.ts";
import { secretChangesOf } from "./secretChangesOf.ts";
import { secretEditorOf } from "./secretEditorOf.ts";
import { secretEventDataOf } from "./secretEventDataOf.ts";

/**
 * Replaces the value of a secret or changes its description and emits
 * `platform.secret.updated`. Needs `write` on it. The old value is gone.
 *
 * @param context - The context of the request.
 * @param input - The id, `If-Match` and the changes.
 * @returns The secret without its value, or why it was not changed.
 */
export async function updateSecret(
  context: IRequestContext,
  input: IUpdateSecretArgs,
): Promise<IResult<ISecret, IRequestError>> {
  const document = checkDocumentId({ documentId: input.documentId, resourceId: input.secretId });
  if (!document.isOk) return document;
  const permitted = await readPermittedSecret(context, { ...input, permission: "write" });
  if (!permitted.isOk) return permitted;
  const available = await assertFeatureBeforeCall(context, permitted.value.tenantId, "store_secrets");
  if (!available.isOk) return available;
  const changes = await secretChangesOf(context, permitted.value, input);
  if (!changes.isOk) return changes;
  return runFeatureTransaction(context, {
    tenantId: permitted.value.tenantId,
    feature: "store_secrets",
    work: async (transaction): Promise<IResult<ISecret, IRequestError>> => {
      const current = await lockCurrentSecret(transaction, input);
      const changed = changedNamesOf(changes.value);
      if (!current.isOk || changed.length === 0) return current;
      await updateSecretRow(transaction, {
        secretId: input.secretId,
        changes: changes.value,
        editor: secretEditorOf(context),
      });
      const updated = await findSecretById(transaction, input);
      if (updated === undefined) return err(internalError("The updated secret was not found."));
      await emitEvent(transaction, {
        type: "platform.secret.updated",
        actor: principalActorOf(context),
        data: { ...secretEventDataOf(updated), changed },
      });
      return ok(updated);
    },
  });
}

/** The attributes an update changes, for the event. */
function changedNamesOf(changes: ISecretChanges): string[] {
  return [
    ...(changes.value === undefined ? [] : ["value"]),
    ...(changes.description === undefined ? [] : ["description"]),
  ];
}
