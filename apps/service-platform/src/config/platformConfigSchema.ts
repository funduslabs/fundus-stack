import { durationSchema } from "@fundusstack/config";
import { keyManagementSchema } from "@fundusstack/secrets";
import { telemetryConfigSchema } from "@fundusstack/server";
import { tlsFilesSchema } from "@fundusstack/mtls";
import { z } from "zod";
import { hostAddressSchema } from "../shared/schemas/hostAddressSchema.ts";
import { internalSubscriberConfigSchema } from "./internalSubscriberConfigSchema.ts";
import { productConfigSchema } from "./productConfigSchema.ts";
import { setupConfigSchema } from "./setupConfigSchema.ts";

/**
 * A proxy duration in milliseconds: at least 1 ms and at most 4 minutes,
 * so it fires before the 5-minute header timeout of Node's `fetch`. That
 * transport also ends a body after 5 minutes without data reaching the
 * proxy, even while a slow client holds the next read back; streams that
 * pause longer than that are closed regardless of these settings.
 */
const proxyDurationSchema = z.number().min(1, "Must be at least 1ms.").max(240_000, "Must be at most 4m.");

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
   */
  baseDomain: hostAddressSchema.optional(),
  /**
   * The address of the platform inside the installation (`host:port`, e.g.
   * `fundus-platform:3000`), where the other services call it instead of a
   * tenant's public address. There the tenant comes from the verified JWT,
   * never from `Host`, and only peers of the internal authority are let in,
   * so it needs `http.tls`. The chart and the Compose setup fill it in.
   */
  internalAddress: hostAddressSchema.optional(),
  /**
   * The scheme of the tenants' public addresses and of the operator address:
   * `https`, or `http` for a setup on the developer's machine. It makes every
   * issuer, its metadata and the audiences of client assertions, whatever
   * scheme the request came with: TLS usually ends at an Ingress or proxy
   * before the service, and no forwarded header decides an issuer.
   */
  publicScheme: z.enum(["https", "http"]).default("https"),
  /** PostgreSQL: the service's schema `platform` and its two roles. */
  database: z.object({
    /** Connection URL of the application role: no owner of the tables, no `BYPASSRLS`. */
    url: z.string().min(1),
    /** Connection URL of the owner role, which runs the migrations and grants the application role its rights. */
    ownerUrl: z.string().min(1),
    /** Maximum number of connections of the application role. */
    poolSize: z.number().int().positive().default(10),
  }),
  /** SpiceDB, reached through its HTTP API. */
  spiceDb: z.object({
    /** Base URL of the HTTP API, e.g. `http://spicedb:8443`. */
    url: z.url(),
    /** Preshared key SpiceDB was started with. */
    presharedKey: z.string().min(1),
  }),
  /** The outbox of state changes: events and SpiceDB relationship writes. */
  outbox: z
    .object({
      /** How many messages one replica claims at once. */
      batchSize: z.number().int().positive().default(20),
      /** Attempts before a message is set aside as `dead`. */
      maxAttempts: z.number().int().positive().default(10),
    })
    .prefault({}),
  /** HTTP behaviour of the routes and the error handler. */
  http: z
    .object({
      /** Validate every handler result against the documented response schema (on in tests, off in production). */
      validateResponses: z.boolean().default(false),
      /** Addresses of reverse proxies whose `X-Forwarded-For` is trusted for the client address. */
      trustedProxies: z.array(z.string().min(1)).default([]),
      /**
       * `service-gateway` is the only way to reach this service. Only then
       * does it give the gateway a platform JWT for a session cookie or
       * token (the lookup `exchange`): without a gateway to withhold the
       * headers of that lookup, a client could ask for the JWT itself.
       */
      behindGateway: z.boolean().default(false),
      /**
       * Mutual TLS inside the installation: the platform's certificate, its
       * key and the internal authority, as files that are read again when
       * they change. With it the platform serves only HTTPS, answers no
       * request without a client certificate of the internal authority but
       * its health checks, and calls the products over mutual TLS only.
       */
      tls: tlsFilesSchema.optional(),
    })
    .prefault({}),
  /**
   * The way out of `service-gateway` (policy § 9.5 (6)), where the platform
   * calls URLs that tenants entered. With it, webhook deliveries to tenant
   * subscriptions leave through the gateway, which decides what they may
   * reach (`gateway.wayOut`), and private addresses are reached unless the
   * gateway blocks them. Without it, the platform connects itself and
   * refuses them but for `webhooks.allowedPrivateAddresses`. An `https:`
   * address with `http.tls`.
   */
  wayOut: z.object({ url: z.url() }).optional(),
  /** Traces and metrics (ADR G-0011 §10): OTLP export and the Prometheus endpoint, each off until configured. */
  telemetry: telemetryConfigSchema,
  /** The operators of the installation: email addresses that sign in on the operator address (ADR G-0012 §1.5). */
  operators: z
    .array(z.email())
    .default([])
    .transform((addresses) => addresses.map((address) => address.toLowerCase())),
  /** Outgoing mail: sign-in codes and invitations. */
  mail: z
    .object({
      /** Sender of every mail. */
      from: z.string().min(1).default("Fundus <no-reply@localhost>"),
      /** The SMTP server mails are handed to. */
      smtp: z
        .object({
          /** Host name of the SMTP server. */
          host: z.string().min(1).default("localhost"),
          /** Port of the SMTP server. */
          port: z.number().int().positive().default(587),
          /** Use TLS from the start (port 465); otherwise STARTTLS when the server offers it. */
          tls: z.enum(["implicit", "starttls"]).default("starttls"),
          /** User name, when the server needs authentication. */
          user: z.string().min(1).optional(),
          /** Password of `user`, a reference such as `${env:NAME}`. */
          password: z.string().min(1).optional(),
        })
        .prefault({}),
    })
    .prefault({}),
  /** Authenticator apps (TOTP). */
  mfa: z
    .object({
      /** Issuer shown in authenticator apps. */
      issuer: z.string().min(1).default("Fundus"),
      /** Removed: the authenticator secrets are encrypted with the data keys of `keyManagement`. */
      encryptionKeys: z
        .never({ error: "platform.mfa.encryptionKeys is gone: set platform.keyManagement." })
        .optional(),
    })
    .prefault({}),
  /** Valkey: realtime fan-out between replicas (pub/sub, ADR G-0011 §8.7). */
  valkey: z.object({
    /** Connection URL, `redis://[user:password@]host:port[/db]`; a reference such as `${env:NAME}` when it holds a password. */
    url: z.string().min(1),
  }),
  /** Tenant webhooks (ADR G-0012 §9.4). */
  webhooks: z
    .object({
      /** Removed: the signing secrets are encrypted with the data keys of `keyManagement`. */
      encryptionKeys: z
        .never({ error: "platform.webhooks.encryptionKeys is gone: set platform.keyManagement." })
        .optional(),
      /** Attempts of one delivery before it is `dead`; retries wait `durations.webhookRetry`, doubled each time. */
      maxAttempts: z.number().int().positive().default(8),
      /** Failed attempts in a row after which a subscription disables itself (`consecutive_failures`). */
      disableAfterFailures: z.number().int().positive().default(50),
      /** Deliveries one replica attempts at the same time. */
      concurrency: z.number().int().positive().default(10),
      /** Whether endpoints may use plain `http`; off, only `https` URLs are accepted. */
      allowHttp: z.boolean().default(false),
      /**
       * Private, loopback and link-local addresses endpoints may still resolve to
       * (exact IP addresses). Every other such address is refused, at subscription
       * time for IP literals and at connection time for host names.
       */
      allowedPrivateAddresses: z.array(z.string().min(1)).default([]),
    })
    .prefault({}),
  /**
   * The services of the installation that react to events of others
   * (`Webhooks and realtime`): each gets the events of every tenant whose
   * type matches, signed Standard Webhooks. A subscriber may be any service,
   * whether or not it is a product.
   */
  internalSubscribers: z
    .array(internalSubscriberConfigSchema)
    .default([])
    .refine(
      (subscribers) => new Set(subscribers.map((subscriber) => subscriber.name)).size === subscribers.length,
      "Every internal subscriber name may appear once.",
    ),
  /**
   * The one tenant of a self-hosted installation, created at the first
   * start. Without it the start creates no tenant: operators create them.
   */
  setup: setupConfigSchema.optional(),
  /**
   * The products of the installation (ADR G-0011 §3.4): where each is
   * reached and its credential secret. Every product listed is installed;
   * which tenants have it enabled is data (`Product enablement`).
   */
  products: z
    .array(productConfigSchema)
    .default([])
    .refine(
      (products) => new Set(products.map((product) => product.slug)).size === products.length,
      "Every product slug may appear once.",
    ),
  /** Removed: the private signing keys are encrypted with the data key of the installation. */
  signingKeys: z.never({ error: "platform.signingKeys is gone: set platform.keyManagement." }).optional(),
  /**
   * Envelope encryption of stored secrets: where the master key is that
   * encrypts the data keys. `type: file` reads it from files (also a mounted
   * Kubernetes secret), `type: transit` uses OpenBao or HashiCorp Vault.
   */
  keyManagement: keyManagementSchema,
  /** Removed: products are enabled per tenant, not licensed. */
  licensing: z
    .never({
      error:
        "platform.licensing is gone: products have no licenses, plans or retention. A product is enabled or not for each tenant; a self-hosted platform enables every installed product at each start.",
    })
    .optional(),
  /** Limits of passwordless sign-in. */
  signIn: z
    .object({
      /** Wrong codes (email, authenticator or recovery) before a sign-in fails. */
      maxAttempts: z.number().int().positive().default(5),
      /** How many times the email code of one sign-in can be sent again. */
      maxResends: z.number().int().nonnegative().default(3),
    })
    .prefault({}),
  /** The screens the OAuth authorization endpoint sends browsers to, as paths on the tenant origin. */
  oauth: z
    .object({
      /** Sign-in screen; gets the authorization request to repeat as `returnTo`. */
      signInPath: z.string().startsWith("/").default("/sign-in"),
      /** Consent screen; gets the pending authorization as `authorization`. */
      consentPath: z.string().startsWith("/").default("/consent"),
      /** Fetching the keys of clients that registered a `jwks_uri`. */
      jwksUri: z
        .object({
          /** Whether a `jwks_uri` may use plain `http`; off, only `https`. */
          allowHttp: z.boolean().default(false),
          /**
           * Private, loopback and link-local addresses a `jwks_uri` may still
           * resolve to (exact IP addresses). Every other such address is refused.
           */
          allowedPrivateAddresses: z.array(z.string().min(1)).default([]),
          /** How long fetched keys are used before they are fetched again. */
          maxAge: durationSchema.prefault("5m"),
        })
        .prefault({}),
    })
    .prefault({}),
  /** Limits of browser sessions. */
  sessions: z
    .object({
      /** Wrong codes at `reauthenticate` before the session is revoked. */
      maxReauthenticationFailures: z.number().int().positive().default(5),
    })
    .prefault({}),
  /** Request limits; counted in windows of `durations.rateLimitWindow`. */
  rateLimits: z
    .object({
      /** Requests per client address and window. */
      requestsPerClient: z.number().int().positive().default(600),
      /** Sign-ins started per email address within `durations.signInAddressWindow`. */
      signInsPerAddress: z.number().int().positive().default(5),
    })
    .prefault({}),
  /** Lifetimes and intervals; short in the test configuration. */
  durations: z
    .object({
      /** How long an emailed sign-in code is valid. */
      signInCode: durationSchema.prefault("10m"),
      /** Minimum time between two resends of a sign-in code. */
      signInCodeResend: durationSchema.prefault("30s"),
      /** How long a sign-in counts as recent for operations that need reauthentication. */
      reauthentication: durationSchema.prefault("10m"),
      /** How long an unwrapped data key is kept in memory. */
      dataKeyCache: durationSchema.prefault("1m"),
      /** Lifetime of a browser session. */
      session: durationSchema.prefault("12h"),
      /** Lifetime of an OAuth authorization code. */
      authorizationCode: durationSchema.prefault("60s"),
      /** How long a pending authorization waits on the consent screen. */
      authorizationRequest: durationSchema.prefault("10m"),
      /** Lifetime of an OAuth access token. */
      accessToken: durationSchema.prefault("1h"),
      /** Lifetime of an OAuth refresh token. */
      refreshToken: durationSchema.prefault("30d"),
      /** How long an invitation can be accepted. */
      invitation: durationSchema.prefault("7d"),
      /** Window in which `rateLimits.requestsPerClient` is counted. */
      rateLimitWindow: durationSchema.prefault("1m"),
      /** Window in which `rateLimits.signInsPerAddress` is counted. */
      signInAddressWindow: durationSchema.prefault("10m"),
      /** How often `lastActiveAt` of a session is updated at most. */
      sessionActivity: durationSchema.prefault("1m"),
      /** How long expired sessions and sign-ins are kept before they are deleted. */
      sessionRetention: durationSchema.prefault("30d"),
      /** Pause between two deletions of the sessions and sign-ins past `sessionRetention`. */
      sessionPurge: durationSchema.prefault("1h"),
      /** How long in-app notifications are kept before they are deleted. */
      notificationRetention: durationSchema.prefault("90d"),
      /** Pause between two deletions of the notifications past `notificationRetention`. */
      notificationPurge: durationSchema.prefault("1h"),
      /**
       * Pause between two checks for tenants, and disabled products' data, whose
       * final deletion can run (all services confirmed), and for reminders of what
       * waits. The 30 days before a final deletion are fixed.
       */
      tenantDeletionPoll: durationSchema.prefault("1m"),
      /** How long a stored response is replayed for the same `Idempotency-Key`. */
      idempotencyKey: durationSchema.prefault("24h"),
      /** How long one readiness check may take before it counts as failed. */
      readinessTimeout: durationSchema.prefault("2s"),
      /** Pause before a failed start step (migrations, SpiceDB schema) is tried again. */
      startRetry: durationSchema.prefault("2s"),
      /** Pause of the outbox dispatcher when it found nothing to do. */
      outboxPoll: durationSchema.prefault("1s"),
      /** How long a claimed outbox message stays with its replica before another may take it. */
      outboxLease: durationSchema.prefault("1m"),
      /** Delay before the first retry of a failed outbox message; doubles with every attempt. */
      outboxRetry: durationSchema.prefault("5s"),
      /** How long processed outbox messages are kept before they are deleted; `dead` ones stay. */
      outboxRetention: durationSchema.prefault("7d"),
      /** How long a webhook endpoint may take to answer a delivery. */
      webhookTimeout: durationSchema.prefault("10s"),
      /** Delay before the first retry of a failed delivery; doubles with every attempt. */
      webhookRetry: durationSchema.prefault("30s"),
      /** Pause of the delivery worker when no delivery was due. */
      webhookPoll: durationSchema.prefault("1s"),
      /** How long the previous secret keeps signing after a rotation. */
      webhookSecretOverlap: durationSchema.prefault("24h"),
      /** Removed: nothing expires by itself any more. */
      licenseSweep: z
        .never({ error: "platform.durations.licenseSweep is gone: nothing expires by itself any more." })
        .optional(),
      /** How long deliveries are kept and listed. */
      webhookRetention: durationSchema.prefault("30d"),
      /** Interval of the keep-alive comment on open event streams. */
      eventStreamHeartbeat: durationSchema.prefault("25s"),
      /**
       * How long a client certificate of a tenant is valid that the platform
       * signs for the gateway; the gateway renews it after two thirds.
       */
      tenantClientCertificate: durationSchema.prefault("1d"),
      /** How long a signing key signs before the next one takes over. */
      signingKeyRotation: durationSchema.prefault("30d"),
      /** `max-age` of the JWKS; a key is published twice this long before it signs and after it stopped. */
      jwksMaxAge: durationSchema.prefault("5m"),
      /** How often the manifests of the products are fetched again. */
      manifestRefresh: durationSchema.prefault("1m"),
      /** How long fetching one product manifest may take. */
      manifestTimeout: durationSchema.prefault("5s"),
      /** How long a product may take to send the status and headers of its answer to a proxied request. */
      proxyTimeout: durationSchema.pipe(proxyDurationSchema).prefault("30s"),
      /** How long a streamed answer of a product may stay silent before the proxy closes it; the whole stream has no limit. */
      proxyIdleTimeout: durationSchema.pipe(proxyDurationSchema).prefault("1m"),
    })
    .prefault({}),
});

/**
 * zod schema of the `platform` section of `fundus.config.yaml`
 * (`platformSettingsSchema`), with the rules that span several keys.
 */
export const platformConfigSchema = platformSettingsSchema.superRefine((config, context) => {
  const { setup, operatorAddress, internalAddress } = config;
  // Only mutual TLS keeps callers from outside the installation away from the internal address.
  if (internalAddress !== undefined && config.http.tls === undefined) {
    context.addIssue({
      code: "custom",
      path: ["internalAddress"],
      message:
        "platform.internalAddress needs platform.http.tls: the internal address lets in only peers of the internal authority.",
    });
  }
  // The internal address belongs to no tenant and is not the address of the operators.
  for (const [path, address] of [
    ["setup", setup?.address],
    ["operatorAddress", operatorAddress],
  ] as const) {
    if (internalAddress !== undefined && address === internalAddress) {
      context.addIssue({
        code: "custom",
        path: [path],
        message: `platform.${path === "setup" ? "setup.address" : path} may not be platform.internalAddress.`,
      });
    }
  }
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (setup !== undefined && operatorAddress !== undefined) {
    if (setup.address.split(":")[0] === operatorAddress.split(":")[0]) {
      context.addIssue({
        code: "custom",
        path: ["setup", "address"],
        message:
          "platform.setup.address may not have the host name of platform.operatorAddress: the operator address belongs to no tenant.",
      });
    }
  }
});
