import type { ISessionCredential } from "../../../interfaces/ISessionCredential.ts";

/**
 * The authentication methods of a session (RFC 8176): `otp` for the email
 * code, with `mfa` after an authenticator or recovery code; none for a
 * single sign-on, whose methods only the identity provider knows.
 *
 * @param credential - The session credential, whose `hasMfa` decides whether `mfa` is listed.
 * @returns The values of the `amr` claim.
 */
export function amrOf(credential: ISessionCredential): readonly string[] {
  if (credential.method === "sso") return [];
  return credential.hasMfa ? ["mfa", "otp"] : ["otp"];
}
