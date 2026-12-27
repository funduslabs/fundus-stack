import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import { identityProviderSecretBindingOf } from "./identityProviderSecretBindingOf.ts";

/**
 * The client secret of an identity provider, decrypted with the tenant's
 * key ring and the binding it was encrypted with. It is used for one call
 * to the token endpoint and never stored, logged or returned.
 *
 * @param tenant - The tenant of the provider.
 * @param provider - The provider with its encrypted secret.
 * @returns The secret, or why it cannot be decrypted.
 */
export async function clientSecretOf(
  tenant: ITenant,
  provider: IIdentityProvider,
): Promise<IResult<string, IRequestError>> {
  const ring = await keyRingOf(tenant.id);
  if (!ring.isOk) return ring;
  return decryptSecret({
    keyRing: ring.value,
    ciphertext: provider.clientSecret,
    associatedData: identityProviderSecretBindingOf(tenant.id, provider.id),
  });
}
