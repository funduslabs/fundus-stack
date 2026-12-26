import { telemetryConfigSchema } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import { smtpConfigSchema } from "./smtpConfigSchema.ts";

/** The entry `smtp-mail` of the section `extensions` of `fundus.config.yaml`. */
export const smtpMailConfigSchema = z.object({
  /** Lowest level that is logged. */
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
  /**
   * The secret the platform signs its requests with (`whsec_` and the key in
   * base64), the same as the signing secret in `mail` of the platform: a
   * reference such as `${env:MAIL_SIGNING_SECRET}`.
   */
  signingSecret: z
    .string()
    .regex(/^whsec_[A-Za-z0-9+/]{32,}={0,2}$/u, "Must be whsec_ and at least 24 bytes in base64."),
  /** The mail server. */
  smtp: smtpConfigSchema,
  /** Traces and metrics. */
  telemetry: telemetryConfigSchema,
});
