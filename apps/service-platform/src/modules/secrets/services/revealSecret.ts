import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IRevealedSecret } from "../interfaces/IRevealedSecret.ts";
import type { ISecretId } from "../interfaces/ISecretId.ts";
import { findEncryptedValue } from "../repositories/findEncryptedValue.ts";
import { lockSecret } from "../repositories/lockSecret.ts";
import { assertPersonCalls } from "./assertPersonCalls.ts";
import { decryptValue } from "./decryptValue.ts";
import { readPermittedSecret } from "./readPermittedSecret.ts";
import { secretEventDataOf } from "./secretEventDataOf.ts";

/**
 * Reads the value of a secret for a person with `reveal` on it and emits
 * `platform.secret.revealed`. The value leaves only once the event is
 * stored, so nobody sees one unrecorded.
 *
 * @param context - The context of the request.
 * @param input - The id of the secret.
 * @returns The secret with its value, or why it is not shown.
 */
export async function revealSecret(
  context: IRequestContext,
  input: ISecretId,
): Promise<IResult<IRevealedSecret, IRequestError>> {
  const person = assertPersonCalls(context);
  if (!person.isOk) return person;
  const permitted = await readPermittedSecret(context, { ...input, permission: "reveal" });
  if (!permitted.isOk) return permitted;
  const { tenantId, folderId } = permitted.value;
  const keyRing = await keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<IRevealedSecret, IRequestError>> => {
      const secret = await lockSecret(transaction, input);
      const encrypted = await findEncryptedValue(transaction, input);
      if (secret === undefined || encrypted === undefined) return err(notFoundError("The secret"));
      const place = { tenantId, folderId, secretId: secret.id };
      const value = decryptValue({ keyRing: keyRing.value, place, encrypted });
      if (!value.isOk) return value;
      await emitEvent(transaction, {
        type: "platform.secret.revealed",
        actor: principalActorOf(context),
        data: secretEventDataOf(secret),
      });
      return ok({ secret, value: value.value });
    },
  });
}
