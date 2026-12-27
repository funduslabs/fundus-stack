import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { IEncryptClientSecretArgs } from "../interfaces/IEncryptClientSecretArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";

/**
 * The secret of a pre-registered client as the `clientSecret` to store,
 * encrypted and bound to the tenant, issuer and client id, as
 * `registerClient` binds a registered client's secret.
 *
 * @param context - The client's configuration with the key ring.
 * @param input - The secret in plain text with the tenant, issuer and client id it is bound to.
 * @returns The ciphertext to store, or the error of the encryption.
 */
export function encryptClientSecret(
  context: IOAuthContext,
  input: IEncryptClientSecretArgs,
): IResult<{ readonly ciphertext: string }, IError> {
  const ciphertext = encryptSecret({
    keyRing: context.keyRing,
    plaintext: input.clientSecret,
    associatedData: clientSecretAssociatedDataOf(input.tenantId, input.issuer, input.clientId),
  });
  return ciphertext.isOk ? ok({ ciphertext: ciphertext.value }) : ciphertext;
}
