/**
 * The namespaces of the platform's own event types (`user.deleted`,
 * `license.expired`; ADR G-0014 as amended). They are reserved: no product
 * slug may use one as its namespace, so a filter such as `user.*` only
 * ever means platform events. `platform` is reserved as well.
 */
export const platformEventNamespaces: ReadonlySet<string> = new Set([
  "application",
  "authorized_application",
  "invitation",
  "license",
  "mfa_factor",
  "organization",
  "permission",
  "platform",
  "recovery_codes",
  "role",
  "service_account",
  "session",
  "sign_in",
  "team",
  "tenant",
  "token",
  "user",
  "webhook_subscription",
]);
