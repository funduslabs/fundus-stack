import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { updateCredential } from "../repositories/updateCredential.ts";
import { revokeServiceAccountTokens } from "../repositories/revokeServiceAccountTokens.ts";
import type { EndCredentialsInput } from "../interfaces/EndCredentialsInput.ts";

/**
 * Revokes the credentials at once with every access token that was issued
 * for them, and emits `platform.service_account_credential.revoked` for each.
 */
export async function endServiceAccountCredentials(input: EndCredentialsInput): Promise<void> {
  const { transaction, credentials } = input;
  const at = new Date();
  for (const credential of credentials) {
    await updateCredential(transaction, { credentialId: credential.id, changes: { revokedAt: at } });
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
}
