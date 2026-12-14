/**
 * Names of the session cookies by realm kind (security schemes
 * `sessionCookie` and `operatorSession` of the API document). The prefix
 * `__Host-` makes a browser keep them only when set by the host itself, with
 * `Secure`, `Path=/` and no `Domain` (policy 09 § 9.4).
 */
export const sessionCookieNames = {
  user: "__Host-fundus_session",
  operator: "__Host-fundus_operator_session",
} as const;
