/**
 * The namespaces of the platform's own event types (`user.deleted`,
 * `product.enabled`; ADR G-0014 as amended). They are reserved: no product
 * slug may use one as its namespace, so a filter such as `user.*` only
 * ever means platform events. `platform` is reserved as well.
 */
export const platformEventNamespaces: ReadonlySet<string> = new Set([
  "application",
  "authorized_application",
  "invitation",
  "mfa_factor",
  "organization",
  "permission",
  "product",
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
