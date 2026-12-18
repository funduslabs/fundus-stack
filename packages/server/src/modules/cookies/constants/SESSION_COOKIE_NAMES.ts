/**
 * Names of the session cookies of the platform by kind (security schemes
 * `sessionCookie` and `operatorSession`). The prefix `__Host-` makes a
 * browser keep them only when set by the host itself, with `Secure`,
 * `Path=/` and no `Domain` (policy 09 § 9.4). Only the gateway and the
 * authorisation server read them (§ 9.5 (3)).
 */
export const SESSION_COOKIE_NAMES = {
  user: "__Host-fundus_session",
  operator: "__Host-fundus_operator_session",
} as const;
