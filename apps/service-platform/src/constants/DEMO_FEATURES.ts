import type { IManifestDemoFeature } from "@fundusstack/platform-sdk/manifest";

/**
 * The platform's own features that are off in demos (policy § 9.9), declared
 * as a product does in its manifest: every way to connect a system of one's
 * own or to store a credential. Its operations refuse them with
 * `assertFeature`; reading and deleting stay possible.
 */
export const DEMO_FEATURES = [
  { name: "add_webhooks", title: { en: "Webhooks", de: "Webhooks" } },
  { name: "connect_secret_sources", title: { en: "Secret sources", de: "Secret-Quellen" } },
  { name: "connect_identity_providers", title: { en: "Identity providers", de: "Identitätsanbieter" } },
  { name: "connect_customer_services", title: { en: "Backend services", de: "Backend-Dienste" } },
  { name: "add_customer_modules", title: { en: "Frontend modules", de: "Frontend-Module" } },
  { name: "store_secrets", title: { en: "Store secrets", de: "Secrets speichern" } },
] as const satisfies readonly IManifestDemoFeature[];
