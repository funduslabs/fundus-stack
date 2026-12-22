/**
 * The namespaces of the platform's own event types (`platform.user.deleted`,
 * `platform.product.enabled`). They are reserved: no product
 * slug may use one as its namespace, so a filter such as `platform.user.*` only
 * ever means platform events. `platform` is reserved as well, and so is
 * `secrets`, the namespace of the SpiceDB definitions of the secret store.
 */
export const PLATFORM_EVENT_NAMESPACES: readonly string[] = [
  "application",
  "authorized_application",
  "identity_provider",
  "invitation",
  "mfa_factor",
  "organization",
  "permission",
  "product",
  "platform",
  "recovery_codes",
  "role",
  "secret",
  "secret_binding",
  "secret_folder",
  "secret_source",
  "secrets",
  "service_account",
  "session",
  "sign_in",
  "team",
  "tenant",
  "token",
  "user",
  "webhook_subscription",
] as const;
