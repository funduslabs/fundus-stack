import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { updateCredential } from "../repositories/updateCredential.ts";
import { revokeServiceAccountTokens } from "../repositories/revokeServiceAccountTokens.ts";
import type { IEndServiceAccountCredentialsArgs } from "../interfaces/IEndServiceAccountCredentialsArgs.ts";

/**
 * Revokes the credentials at once with every access token that was issued
 * for them, and emits `platform.service_account_credential.revoked` for each.
 *
 * @param input - The transaction, the credentials, the actor and the reason.
 * @returns Nothing, or why a credential could not be revoked.
 */
export async function endServiceAccountCredentials(
  input: IEndServiceAccountCredentialsArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, credentials } = input;
  const at = new Date();
  for (const credential of credentials) {
    const revoked = await updateCredential(transaction, {
      credentialId: credential.id,
      changes: { revokedAt: at },
    });
    if (!revoked.isOk) return revoked;
    await emitEvent(transaction, {
      type: "platform.service_account_credential.revoked",
      actor: input.actor,
      data: {
        credentialId: credential.id,
        serviceAccountId: credential.serviceAccountId,
        kind: credential.kind,
        reason: input.reason,
      },
    });
  }
  await revokeServiceAccountTokens(transaction, { credentialIds: credentials.map(({ id }) => id) });
  return ok(undefined);
}
