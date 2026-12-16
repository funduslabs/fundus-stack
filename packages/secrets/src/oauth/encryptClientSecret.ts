import { encryptSecret } from "../encryptSecret.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { EncryptClientSecretInput } from "./interfaces/EncryptClientSecretInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";

/**
 * The secret of a pre-registered client as the `clientSecret` to store,
 * encrypted and bound to the tenant, issuer and client id, as
 * `registerClient` binds a registered client's secret.
 */
export function encryptClientSecret(
  context: OAuthContext,
  input: EncryptClientSecretInput,
): { readonly ciphertext: string } {
  return {
    ciphertext: encryptSecret({
      keyRing: context.keyRing,
      plaintext: input.clientSecret,
      associatedData: clientSecretAssociatedDataOf(input.tenantId, input.issuer, input.clientId),
    }),
  };
}
