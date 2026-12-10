import { durationSchema } from "@funduslabs/config";
import { keyRingSchema } from "@funduslabs/secrets";
import { telemetryConfigSchema } from "@funduslabs/server";
import { z } from "zod";
import { productConfigSchema } from "./productConfigSchema.ts";

/**
 * A proxy duration in milliseconds: at least 1 ms and at most 4 minutes,
 * so it fires before the 5-minute header timeout of Node's `fetch`. That
 * transport also ends a body after 5 minutes without data reaching the
 * proxy, even while a slow client holds the next read back; streams that
 * pause longer than that are closed regardless of these settings.
 */
const proxyDurationSchema = z.number().min(1, "Must be at least 1ms.").max(240_000, "Must be at most 4m.");

/**
 * zod schema of the `platform` section of `fundus.config.yaml`. Every key
 * except the connections to PostgreSQL and SpiceDB has a default. Durations
 * are written like `10m` and parsed to milliseconds. Secrets (passwords in
 * the database URLs, the SpiceDB key) are references such as
 * `${env:NAME}`, never literal values.
 */
export const platformConfigSchema = z
  .object({
    /** Minimum level of the JSON log lines. */
    logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
    /** How tenants are reached (ADR G-0011 §5). */
    tenancy: z
      .object({
        /** `single`: the base URL is the one tenant; `multi`: every tenant has its subdomain of `baseDomain`. */
        mode: z.enum(["single", "multi"]).default("single"),
      })
      .prefault({}),
    /** URL of the installation in `single` mode; its host is the base host and the tenant host. */
    baseUrl: z.url().default("http://localhost:3000"),
    /** Domain of the installation in `multi` mode: the base host; tenants are `<slug>.<baseDomain>`. */
    baseDomain: z
      .string()
      .regex(/^[a-z0-9.-]+$/u)
      .optional(),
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
      })
      .prefault({}),
    /** Traces and metrics (ADR G-0011 §10): OTLP export and the Prometheus endpoint, each off until configured. */
    telemetry: telemetryConfigSchema,
    /** The operators of the installation: email addresses that sign in on the base host (ADR G-0012 §1.5). */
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
    mfa: z.object({
      /** Issuer shown in authenticator apps. */
      issuer: z.string().min(1).default("Fundus"),
      /** Key ring that encrypts the authenticator secrets at rest: `active` key id and `keys` by id, each the base64 of 32 bytes as a reference such as `${env:NAME}`. */
      encryptionKeys: keyRingSchema,
    }),
    /** Valkey: realtime fan-out between replicas (pub/sub, ADR G-0011 §8.7). */
    valkey: z.object({
      /** Connection URL, `redis://[user:password@]host:port[/db]`; a reference such as `${env:NAME}` when it holds a password. */
      url: z.string().min(1),
    }),
    /** Tenant webhooks (ADR G-0012 §9.4). */
    webhooks: z.object({
      /** Key ring that encrypts the signing secrets of subscriptions at rest: `active` key id and `keys` by id, each the base64 of 32 bytes as a reference such as `${env:NAME}`. */
      encryptionKeys: keyRingSchema,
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
    }),
    /**
     * The products of the installation (ADR G-0011 §3.4, ADR G-0012 §12):
     * where each is reached, its credential secret and its plans. Every
     * product listed is offered to every tenant.
     */
    products: z
      .array(productConfigSchema)
      .default([])
      .refine(
        (products) => new Set(products.map((product) => product.slug)).size === products.length,
        "Every product slug may appear once.",
      ),
    /** Keys that sign product JWTs and product credentials (`/auth/oauth/jwks`). */
    signingKeys: z.object({
      /** Key ring that encrypts the private signing keys at rest: `active` key id and `keys` by id, each the base64 of 32 bytes as a reference such as `${env:NAME}`. */
      encryptionKeys: keyRingSchema,
    }),
    /** Product licenses (ADR G-0012 §12). */
    licensing: z
      .object({
        /** Days a tenant's product data is kept after its license expired (`dataRetainedUntil`). */
        dataRetentionDays: z.number().int().nonnegative().default(90),
        /** Where organizations ask for a license or a change of one; the console offers to write to it. Unset: no such offer. */
        salesEmail: z.email().optional(),
      })
      .prefault({}),
    /** Limits of passwordless sign-in. */
    signIn: z
      .object({
        /** Wrong codes (email, authenticator or recovery) before a sign-in fails. */
        maxAttempts: z.number().int().positive().default(5),
        /** How many times the email code of one sign-in can be sent again. */
        maxResends: z.number().int().nonnegative().default(3),
      })
      .prefault({}),
    /** Personal access tokens and API tokens (ADR G-0012 §3). */
    tokens: z
      .object({
        /** Longest lifetime of a new token, e.g. `90d`; tokens without `expiresAt` get it. Unset: tokens may never expire. */
        maxLifetime: durationSchema.optional(),
      })
      .prefault({}),
    /** The screens the OAuth authorization endpoint sends browsers to, as paths on the tenant origin. */
    oauth: z
      .object({
        /** Sign-in screen; gets the authorization request to repeat as `returnTo`. */
        signInPath: z.string().startsWith("/").default("/sign-in"),
        /** Consent screen; gets the pending authorization as `authorization`. */
        consentPath: z.string().startsWith("/").default("/consent"),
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
        /** How often `lastUsedAt` of a personal access token or API token is updated at most. */
        tokenActivity: durationSchema.prefault("1m"),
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
        /** Pause of the license sweeper between two looks for licenses whose trial, term or data retention ended. */
        licenseSweep: durationSchema.prefault("1m"),
        /** How long deliveries are kept and listed. */
        webhookRetention: durationSchema.prefault("30d"),
        /** Interval of the keep-alive comment on open event streams. */
        eventStreamHeartbeat: durationSchema.prefault("25s"),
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
  })
  .refine((config) => config.tenancy.mode === "single" || config.baseDomain !== undefined, {
    message: "platform.baseDomain is required when platform.tenancy.mode is multi.",
    path: ["baseDomain"],
  });
