import { durationSchema } from "@fundusstack/server-sdk/config";
import { tlsFilesSchema } from "@fundusstack/server-sdk/mtls";
import { telemetryConfigSchema } from "@fundusstack/server-sdk/http";
import { z } from "zod";

/**
 * A forwarding duration in milliseconds: at least 1 ms and at most 4
 * minutes, so it fires before the 5-minute header timeout of Node's
 * `fetch`. That transport also ends a body after 5 minutes without data;
 * streams that pause longer than that are closed regardless.
 */
const forwardingDurationSchema = z
  .number()
  .min(1, "Must be at least 1ms.")
  .max(240_000, "Must be at most 4m.");

/** Requests per window of a rate limit. */
const rateLimitSchema = z.number().int().positive();

/**
 * zod schema of the `gateway` section of `fundus.config.yaml`. Only
 * `platformUrl`, `appPlatformUrl` and `wayOut` are required; with `tls` both URLs must be `https:`.
 */
export const gatewayConfigSchema = z
  .object({
    /** Minimum level of the JSON log lines. */
    logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
    /** Base URL of `service-platform`, which answers every request that is not a call to a product. */
    platformUrl: z.url(),
    /**
     * Base URL of `app-platform`, which serves the host page and its files.
     * The gateway forwards to it every `GET` and `HEAD` at a tenant's address
     * outside the API, the module files and the services' own paths, and sets
     * the Content Security Policy of the page itself. With `tls` it must be
     * `https:`: the page's integrity matters, so it is reached over mutual
     * TLS like every service of the installation.
     */
    appPlatformUrl: z.url(),
    /**
     * The installation's Valkey, the one of `service-platform`, where the JWTs
     * of exchanged credentials are cached and revocations delete them; without
     * it the platform is asked on every request.
     */
    valkey: z.object({ url: z.string().min(1) }).optional(),
    /** HTTP behaviour. */
    http: z
      .object({
        /** Addresses of reverse proxies whose `X-Forwarded-For` is trusted for the client address. */
        trustedProxies: z.array(z.string().min(1)).default([]),
      })
      .prefault({}),
    /**
     * Requests per window (`durations.rateLimitWindow`) that the gateway
     * forwards to a service, counted in `valkey` for every replica together.
     * A caller the gateway authenticated counts per tenant and per credential
     * (session or token); every other request, the sign-in and the token
     * endpoint among them, per client address, of IPv6 per /64 network. Each
     * service has counters of its own, and at an address of its own one more
     * for the requests the gateway refuses there.
     */
    rateLimits: z
      .object({
        /** Per tenant. */
        perTenant: rateLimitSchema.default(6000),
        /** Per credential: a session, an access token or a service account's token. */
        perCredential: rateLimitSchema.default(600),
        /** Per client address, for requests without a credential that authenticates anybody. */
        perClient: rateLimitSchema.default(600),
        /** Other limits for single services, by slug (`platform`, a product or `x-<name>`). */
        services: z
          .record(
            z.string().regex(/^[a-z][a-z0-9-]*$/u, "Must be the slug of a service."),
            z.object({
              perTenant: rateLimitSchema.optional(),
              perCredential: rateLimitSchema.optional(),
              perClient: rateLimitSchema.optional(),
            }),
          )
          .default({}),
      })
      .prefault({}),
    /** Traces and metrics. */
    telemetry: telemetryConfigSchema,
    durations: z
      .object({
        /** How long a service may take to send the status and headers of its answer. */
        forwardTimeout: durationSchema.pipe(forwardingDurationSchema).prefault("30s"),
        /**
         * How long a streamed answer may stay silent before the gateway closes it; the whole stream has no limit.
         * Server-sent events have `eventStreamIdleTimeout` instead.
         */
        forwardIdleTimeout: durationSchema.pipe(forwardingDurationSchema).prefault("1m"),
        /**
         * How long a stream of server-sent events (`text/event-stream`) may stay silent before the gateway closes
         * it. Its service sends keep-alive comments, so silence this long means the service hangs. The default is
         * three heartbeats of `service-platform`'s event stream (`durations.eventStreamHeartbeat`, 25 s).
         */
        eventStreamIdleTimeout: durationSchema.pipe(forwardingDurationSchema).prefault("75s"),
        /**
         * How often the gateway checks whether the session or token behind an open event stream of the platform was
         * revoked; it closes the stream when it was (policy § 9.5 (2)).
         */
        revocationCheck: durationSchema.prefault("5s"),
        /**
         * How long the gateway keeps what a host is (a tenant's address, its suspension, the operator address or
         * none) before it asks `service-platform` again. A suspension or a new address reaches it within this time;
         * `0ms` asks on every request.
         */
        tenantCache: durationSchema.prefault("5s"),
        /**
         * How long the gateway uses the OpenAPI document of a service with an address of its own before it reads it
         * again: a withdrawn operation is refused within this time.
         */
        serviceDocumentRefresh: durationSchema
          .pipe(z.number().min(1, "Must be at least 1ms."))
          .prefault("1m"),
        /**
         * How old that document may get while it cannot be read again. After it, nothing is served at the address, so
         * an operation the service withdrew meanwhile does not stay public.
         */
        serviceDocumentMaxAge: durationSchema
          .pipe(z.number().min(1, "Must be at least 1ms."))
          .prefault("15m"),
        /** The window in which `rateLimits` are counted. */
        rateLimitWindow: durationSchema.pipe(z.number().min(1_000, "Must be at least 1s.")).prefault("1m"),
        /** How long `service-platform` may take to answer a readiness check. */
        readinessTimeout: durationSchema.prefault("2s"),
      })
      .prefault({}),
    /**
     * Mutual TLS inside the installation: the gateway's certificate of the
     * internal authority, its key and that authority, as files that are read
     * again when they change. With it the gateway reaches `service-platform`
     * and the products only over mutual TLS and refuses every `http:` address.
     */
    tls: tlsFilesSchema.optional(),
    /**
     * The way out for calls of the services to URLs that tenants entered
     * (policy § 9.5 (6)), on a port of its own that no Ingress or published
     * port points to. The services of the installation connect to no such
     * URL themselves, so the gateway does not start without it. With `tls`
     * it serves mutual TLS only. Its networks also guard every other
     * connection to a server of a tenant, such as a customer service.
     */
    wayOut: z.object({
      /** The port it listens on, other than the public one. */
      port: z.number().int().min(1).max(65_535),
      /** The address it listens on; all addresses when absent. */
      host: z.string().min(1).optional(),
      /**
       * The networks of the installation's own cluster, which are never
       * reached: in Kubernetes the pod and service networks and those of
       * the nodes, in Compose the networks of the project.
       */
      clusterNetworks: z.array(z.string().min(1)).min(1, "Name the networks of the installation."),
      /** Further addresses and networks that are never reached. */
      blockedNetworks: z.array(z.string().min(1)).default([]),
      /** Whether all private networks are blocked too, as in Fundus Cloud. */
      shouldBlockPrivateNetworks: z.boolean().default(false),
      /** NAT64 prefixes of the installation (`/96`), whose addresses are checked as IPv4. */
      nat64Prefixes: z.array(z.string().min(1)).default([]),
    }),
  })
  .refine((config) => config.tls === undefined || new URL(config.platformUrl).protocol === "https:", {
    path: ["platformUrl"],
    message: "Must be an https: URL when tls is set.",
  })
  .refine((config) => config.tls === undefined || new URL(config.appPlatformUrl).protocol === "https:", {
    path: ["appPlatformUrl"],
    message: "Must be an https: URL when tls is set.",
  });
