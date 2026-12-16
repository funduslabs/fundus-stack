import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { OAuthClientCredentials } from "./interfaces/OAuthClientCredentials.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { ReEncryptClientSecretInput } from "./interfaces/ReEncryptClientSecretInput.ts";
import { reEncryptWithKeyRings } from "./reEncryptWithKeyRings.ts";

/**
 * Moves a stored client's secret to the active key of the client's key
 * ring, with the same binding. The same object comes back when there is
 * nothing to move: no secret, a reference, or a ciphertext already under
 * the active key.
 */
export function reEncryptClientSecret(
  context: OAuthContext,
  input: ReEncryptClientSecretInput,
): OAuthClientCredentials {
  const { client } = input;
  const secret = client.clientSecret;
  if (secret === undefined || !("ciphertext" in secret)) return client;
  const ciphertext = reEncryptWithKeyRings(
    context,
    secret.ciphertext,
    clientSecretAssociatedDataOf(input.tenantId, client.issuer, client.clientId),
  );
  return ciphertext === secret.ciphertext ? client : { ...client, clientSecret: { ciphertext } };
}
