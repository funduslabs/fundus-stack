import { durationSchema } from "@fundusstack/config";
import { z } from "zod";

/**
 * zod schema of the `platform` section of `fundus.config.yaml`. Every key has
 * a default, so an empty section starts a development service. Durations are
 * written like `10m` and parsed to milliseconds.
 */
export const platformConfigSchema = z.object({
  /** Minimum level of the JSON log lines. */
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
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
    })
    .prefault({}),
});
