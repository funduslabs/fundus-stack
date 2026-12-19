import type { ISessionCredential } from "../../../interfaces/ISessionCredential.ts";

/**
 * The authentication methods of a session (RFC 8176): `otp` for the email
 * code, with `mfa` after an authenticator or recovery code.
 */
export function amrOf(credential: ISessionCredential): readonly string[] {
  return credential.hasMfa ? ["mfa", "otp"] : ["otp"];
}
