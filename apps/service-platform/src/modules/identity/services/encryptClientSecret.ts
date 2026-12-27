import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { IEncryptClientSecretArgs } from "../interfaces/IEncryptClientSecretArgs.ts";
import { identityProviderSecretBindingOf } from "./identityProviderSecretBindingOf.ts";

/**
 * Encrypts the client secret of an identity provider with the tenant's
 * data key, bound to the provider (`identityProviderSecretBindingOf`). Runs
 * before the transaction that stores it.
 *
 * @param input - The tenant, the provider and the plain secret.
 * @returns The ciphertext, or why it could not be encrypted.
 */
export async function encryptClientSecret(
  input: IEncryptClientSecretArgs,
): Promise<IResult<string, IRequestError>> {
  const ring = await keyRingOf(input.tenantId);
  if (!ring.isOk) return ring;
  return encryptSecret({
    keyRing: ring.value,
    plaintext: input.clientSecret,
    associatedData: identityProviderSecretBindingOf(input.tenantId, input.identityProviderId),
  });
}
