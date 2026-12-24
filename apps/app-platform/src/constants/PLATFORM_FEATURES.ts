/**
 * The platform's features that are off in demos and that the host's screens
 * look at, as `DEMO_FEATURES` of `service-platform` declares them.
 */
export const PLATFORM_FEATURES = {
  addWebhooks: "add_webhooks",
  connectSecretSources: "connect_secret_sources",
  connectIdentityProviders: "connect_identity_providers",
  connectCustomerServices: "connect_customer_services",
  addCustomerModules: "add_customer_modules",
  storeSecrets: "store_secrets",
} as const;
