import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { IOAuthClientCredentials } from "../interfaces/IOAuthClientCredentials.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IReEncryptClientSecretArgs } from "../interfaces/IReEncryptClientSecretArgs.ts";
import { reEncryptWithKeyRings } from "./reEncryptWithKeyRings.ts";

/**
 * Moves a stored client's secret to the active key of the client's key
 * ring, with the same binding. The same object comes back when there is
 * nothing to move: no secret, a reference, or a ciphertext already under
 * the active key.
 *
 * @param context - The client's configuration with its key rings.
 * @param input - The stored client credentials and the tenant and issuer they are bound to.
 * @returns The credentials under the active key, or the error of the decryption or encryption.
 */
export function reEncryptClientSecret(
  context: IOAuthContext,
  input: IReEncryptClientSecretArgs,
): IResult<IOAuthClientCredentials, IError> {
  const { client } = input;
  const secret = client.clientSecret;
  if (secret === undefined || !("ciphertext" in secret)) return ok(client);
  const ciphertext = reEncryptWithKeyRings(
    context,
    secret.ciphertext,
    clientSecretAssociatedDataOf(input.tenantId, client.issuer, client.clientId),
  );
  if (!ciphertext.isOk) return ciphertext;
  return ok(
    ciphertext.value === secret.ciphertext
      ? client
      : { ...client, clientSecret: { ciphertext: ciphertext.value } },
  );
}
