import { type IError, type IResult, ok } from "@fundusstack/core";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { IEncryptClientSecretArgs } from "../interfaces/IEncryptClientSecretArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";

/**
 * The secret of a pre-registered client as the `clientSecret` to store,
 * encrypted and bound to the tenant, issuer and client id, as
 * `registerClient` binds a registered client's secret.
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
