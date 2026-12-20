import type { ISessionCredential } from "../../../interfaces/ISessionCredential.ts";

/**
 * The authentication methods of a session (RFC 8176): `otp` for the email
 * code, with `mfa` after an authenticator or recovery code; for a single
 * sign-on those the identity provider reported in its ID token
 * (`providerAmrOf`), none if it reported none.
 *
 * @param credential - The session credential: its method, `hasMfa` and the provider's `amr`.
 * @returns The values of the `amr` claim.
 */
export function amrOf(credential: ISessionCredential): readonly string[] {
  if (credential.method === "sso") return credential.amr ?? [];
  return credential.hasMfa ? ["mfa", "otp"] : ["otp"];
}
