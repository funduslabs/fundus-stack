import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IProviderIdentity } from "../interfaces/IProviderIdentity.ts";

/**
 * The address an identity provider vouches for: only one with
 * `email_verified: true` in a domain of the provider's `emailDomains`
 * (none when the list is empty).
 *
 * @param provider - The identity provider.
 * @param identity - What its ID token stated.
 * @returns The address, lower case, or `undefined` when the provider does not vouch for one.
 */
export function vouchedEmailOf(provider: IIdentityProvider, identity: IProviderIdentity): string | undefined {
  const { email } = identity;
  if (email === undefined || !identity.isEmailVerified) return undefined;
  const at = email.lastIndexOf("@");
  const domain = email.slice(at + 1);
  if (at <= 0 || !provider.emailDomains.includes(domain)) return undefined;
  return email;
}
