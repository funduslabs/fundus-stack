import { keyManagementSchema } from "@fundusstack/server-sdk/secrets";
import { telemetryConfigSchema } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import { hostAddressSchema } from "./hostAddressSchema.ts";
import { reservedHostsSchema } from "./reservedHostsSchema.ts";
import { refineInternalAddress } from "./refineInternalAddress.ts";
import { refineSetupAddress } from "./refineSetupAddress.ts";
import { setupConfigSchema } from "./setupConfigSchema.ts";
import { supportConfigSchema } from "./supportConfigSchema.ts";
import { databaseConfigSchema } from "./databaseConfigSchema.ts";
import { spiceDbConfigSchema } from "./spiceDbConfigSchema.ts";
import { outboxConfigSchema } from "./outboxConfigSchema.ts";
import { httpConfigSchema } from "./httpConfigSchema.ts";
import { operatorsConfigSchema } from "./operatorsConfigSchema.ts";
import { operatorServicesConfigSchema } from "./operatorServicesConfigSchema.ts";
import { mailConfigSchema } from "./mailConfigSchema.ts";
import { privacyConfigSchema } from "./privacyConfigSchema.ts";
import { mfaConfigSchema } from "./mfaConfigSchema.ts";
import { valkeyConfigSchema } from "./valkeyConfigSchema.ts";
import { webhooksConfigSchema } from "./webhooksConfigSchema.ts";
import { internalSubscribersConfigSchema } from "./internalSubscribersConfigSchema.ts";
import { modulesConfigSchema } from "./modulesConfigSchema.ts";
import { productsConfigSchema } from "./productsConfigSchema.ts";
import { licensingConfigSchema } from "./licensingConfigSchema.ts";
import { signInConfigSchema } from "./signInConfigSchema.ts";
import { oauthConfigSchema } from "./oauthConfigSchema.ts";
import { sessionsConfigSchema } from "./sessionsConfigSchema.ts";
import { rateLimitsConfigSchema } from "./rateLimitsConfigSchema.ts";
import { durationsConfigSchema } from "./durationsConfigSchema.ts";
import { listsConfigSchema } from "./listsConfigSchema.ts";
import { secretSourcesConfigSchema } from "./secretSourcesConfigSchema.ts";
import { secretsConfigSchema } from "./secretsConfigSchema.ts";
import { demosConfigSchema } from "./demosConfigSchema.ts";
import { refineDemos } from "./refineDemos.ts";
import { refineModules } from "./refineModules.ts";
import { refineOperatorServices } from "./refineOperatorServices.ts";
import { refineServiceAddresses } from "./refineServiceAddresses.ts";
import { serviceAddressesConfigSchema } from "./serviceAddressesConfigSchema.ts";

/**
 * The keys of the `platform` section of `fundus.config.yaml`. Every key
 * except the connections to PostgreSQL and SpiceDB has a default. Durations
 * are written like `10m` and parsed to milliseconds. Secrets (passwords in
 * the database URLs, the SpiceDB key) are references such as
 * `${env:NAME}`, never literal values.
 */
const platformSettingsSchema = z.object({
  /** Minimum level of the JSON log lines. */
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
  /** Removed: there is no tenancy mode. A leftover key stops the start instead of being ignored. */
  tenancy: z
    .never({
      error:
        "platform.tenancy is gone: there is no tenancy mode. Set platform.operatorAddress; every tenant has its own address.",
    })
    .optional(),
  /** Removed: every tenant stores its own address. */
  baseUrl: z
    .never({
      error:
        "platform.baseUrl is gone: every tenant stores its address. Set platform.operatorAddress for the operators.",
    })
    .optional(),
  /**
   * The address of the operators (`host` or `host:port`): a domain of its own that
   * belongs to no tenant, not a subdomain next to them. Operators sign in and manage
   * tenants only there. Without it, or without `operators`, nothing answers there.
   */
  operatorAddress: hostAddressSchema.optional(),
  /**
   * The domain an operator completes the first part of a tenant's address with:
   * `acme` becomes `acme.<baseDomain>`. Without it, an operator enters the full `host`.
   * Demos can have a domain of their own (`demos.baseDomain`).
   */
  baseDomain: hostAddressSchema.optional(),
  /**
   * The host names no tenant may have, because the installation uses them for
   * its own hosts: a label under `baseDomain` (`www` reserves
   * `www.<baseDomain>`) and under `demos.baseDomain`, or a full host name. The list replaces the default
   * (`www`, `mail`, `smtp`, `api`, `admin`, `operator`, `mailpit`, `smoke`);
   * the operator address and `serviceAddresses` are reserved without being listed.
   */
  reservedHosts: reservedHostsSchema,
  /**
   * The address of the platform inside the installation (`host:port`, e.g.
   * `fundus-platform:3000`), where the other services call it instead of a
   * tenant's public address. There the tenant comes from the verified JWT,
   * never from `Host`, and only peers of the internal authority are let in,
   * so it needs `http.tls`. The chart and the Compose setup fill it in.
   */
  internalAddress: hostAddressSchema.optional(),
  /**
   * The scheme of the tenants' public addresses and of the operator address: `https`, or `http`
   * for a setup on the developer's machine. It makes every issuer, its metadata and the audiences
   * of client assertions, whatever scheme the request came with: TLS usually ends at an Ingress or
   * proxy before the service, and no forwarded header decides an issuer.
   */
  publicScheme: z.enum(["https", "http"]).default("https"),
  /** PostgreSQL: the service's schema `platform` and its two roles. */
  database: databaseConfigSchema,
  /** SpiceDB, reached through its HTTP API. */
  spiceDb: spiceDbConfigSchema,
  /** The outbox of state changes: events and SpiceDB relationship writes. */
  outbox: outboxConfigSchema,
  /** HTTP behaviour of the routes and the error handler. */
  http: httpConfigSchema,
  /**
   * The way out of `service-proxy` (policy § 9.5 (6)), where the platform
   * calls URLs that tenants entered: webhook deliveries to tenant
   * subscriptions and the `jwks_uri` of clients. The proxy decides what
   * they may reach (`proxy.wayOut`); the platform connects to no such URL
   * itself, so it does not start without it. An `https:` address with
   * `http.tls`.
   */
  wayOut: z.object({ url: z.url() }),
  /** Traces and metrics: OTLP export and the Prometheus endpoint, each off until configured. */
  telemetry: telemetryConfigSchema,
  /** The operators of the installation: email addresses that sign in on the operator address. */
  operators: operatorsConfigSchema,
  /** The services operators reach on the operator address besides the platform, such as `service-operator`. */
  operatorServices: operatorServicesConfigSchema,
  /**
   * The services with a public address of their own, for people who have no
   * tenant yet. Such an address leads to the public operations of that one
   * service and to nothing else, and no tenant can have it.
   */
  serviceAddresses: serviceAddressesConfigSchema,
  /** The demos: their domain, the products they have and the one service that creates, fills, hands over and deletes them. */
  demos: demosConfigSchema,
  /** Where the people of the tenants get help: the contact link of the installation. */
  support: supportConfigSchema,
  /** Outgoing mail: sign-in codes and invitations. */
  mail: mailConfigSchema,
  /** The privacy notice the mails and the sign-in link, and who is responsible in demos; neither without it. */
  privacy: privacyConfigSchema,
  /** Authenticator apps (TOTP). */
  mfa: mfaConfigSchema,
  /** Valkey: realtime fan-out between replicas (pub/sub). */
  valkey: valkeyConfigSchema,
  /** Tenant webhooks. */
  webhooks: webhooksConfigSchema,
  /**
   * The services of the installation that react to events of others
   * (`Webhooks and realtime`): each gets the events of every tenant whose
   * type matches, signed Standard Webhooks. A subscriber may be any service,
   * whether or not it is a product.
   */
  internalSubscribers: internalSubscribersConfigSchema,
  /**
   * The one tenant of a self-hosted installation, created at the first
   * start. Without it the start creates no tenant: operators create them.
   */
  setup: setupConfigSchema.optional(),
  /**
   * The products of the installation: where each is reached and its credential secret. Every
   * product listed is installed; which tenants have it enabled is data (`Product enablement`).
   */
  products: productsConfigSchema,
  /** The modules of the user interface that belong to no product; every tenant has them (`Module federation`, Registration). */
  modules: modulesConfigSchema,
  /** Removed: the private signing keys are encrypted with the data key of the installation. */
  signingKeys: z.never({ error: "platform.signingKeys is gone: set platform.keyManagement." }).optional(),
  /**
   * Envelope encryption of stored secrets: where the master key is that
   * encrypts the data keys. `type: file` reads it from files (also a mounted
   * Kubernetes secret), `type: transit` uses OpenBao or HashiCorp Vault.
   */
  keyManagement: keyManagementSchema,
  /** Removed: products are enabled per tenant, not licensed. */
  licensing: licensingConfigSchema,
  /** Limits of passwordless sign-in. */
  signIn: signInConfigSchema,
  /** The screens the OAuth authorization endpoint sends browsers to, as paths on the tenant origin. */
  oauth: oauthConfigSchema,
  /** Limits of browser sessions. */
  sessions: sessionsConfigSchema,
  /** Limits the platform counts itself: sign-ins per email address. */
  rateLimits: rateLimitsConfigSchema,
  /** Lifetimes and intervals; short in the test configuration. */
  durations: durationsConfigSchema,
  /** How permission-filtered lists find the visible rows: `LookupResources` up to `lookupLimit`, else a bulk check. */
  lists: listsConfigSchema,
  /** The secret store of the tenants. */
  secrets: secretsConfigSchema,
  /** The secret sources tenants register. */
  secretSources: secretSourcesConfigSchema,
});

/**
 * zod schema of the `platform` section of `fundus.config.yaml`
 * (`platformSettingsSchema`), with the rules that span several keys.
 */
export const platformConfigSchema = platformSettingsSchema.superRefine((config, context) => {
  refineInternalAddress(config, context);
  refineSetupAddress(config, context);
  refineModules(config, context);
  refineOperatorServices(config, context);
  refineServiceAddresses(config, context);
  refineDemos(config, context);
});
