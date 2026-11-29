import { durationSchema } from "@fundusstack/config";
import { z } from "zod";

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
    /** HTTP behaviour of the dispatcher. */
    http: z
      .object({
        /** Validate every handler result against the documented response schema (on in tests, off in production). */
        validateResponses: z.boolean().default(false),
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
        /** Lifetime of an OAuth access token and of the product JWT. */
        accessToken: durationSchema.prefault("15m"),
        /** Lifetime of an OAuth refresh token. */
        refreshToken: durationSchema.prefault("30d"),
        /** How long an invitation can be accepted. */
        invitation: durationSchema.prefault("7d"),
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
      })
      .prefault({}),
  })
  .refine((config) => config.tenancy.mode === "single" || config.baseDomain !== undefined, {
    message: "platform.baseDomain is required when platform.tenancy.mode is multi.",
    path: ["baseDomain"],
  });
