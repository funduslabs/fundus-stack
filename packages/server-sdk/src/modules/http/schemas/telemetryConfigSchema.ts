import { durationSchema } from "../../config/schemas/durationSchema.ts";
import { z } from "zod";

/** Longest interval Node.js timers support (about 24.8 days). */
const MAX_INTERVAL_MS = 2_147_483_647;

/**
 * zod schema of the `telemetry` key a service puts in its section of
 * `fundus.config.yaml`. The Prometheus endpoint is on by
 * default, on port 9464 of every address, so Prometheus can scrape every
 * replica (policy § 10.2 (1)); it has no authentication, so the port is
 * never published with the API. Without `otlp` nothing leaves the process.
 * Use an `https` endpoint when `headers` carry credentials. Header values that are secrets are
 * references such as `${env:NAME}`.
 */
export const telemetryConfigSchema: z.ZodPrefault<
  z.ZodObject<{
    otlp: z.ZodOptional<
      z.ZodObject<{
        endpoint: z.ZodURL;
        headers: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        exportInterval: z.ZodPrefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
        sampleRatio: z.ZodDefault<z.ZodNumber>;
      }>
    >;
    prometheus: z.ZodPrefault<
      z.ZodObject<{
        port: z.ZodDefault<z.ZodNumber>;
        host: z.ZodDefault<z.ZodString>;
      }>
    >;
  }>
> = z
  .object({
    /** Export of traces and metrics to an OpenTelemetry collector over OTLP/HTTP (JSON). */
    otlp: z
      .object({
        /** Base URL of the collector's OTLP/HTTP receiver, e.g. `http://collector:4318`; `/v1/traces` and `/v1/metrics` are appended. */
        endpoint: z.url({ protocol: /^https?$/u }).refine((endpoint) => {
          // Never throws: a malformed URL is reported by `z.url`, without its text in an exception.
          const url = URL.parse(endpoint);
          if (url === null) return true;
          return (
            url.username === "" && url.password === "" && !endpoint.includes("?") && !endpoint.includes("#")
          );
        }, "Must be a base URL without credentials, query or fragment; pass credentials in headers."),
        /** Headers sent with every export, e.g. an authorization header as `${env:NAME}`. */
        headers: z.record(z.string().min(1), z.string()).default({}),
        /** How long spans are batched and how often metrics are pushed. */
        exportInterval: durationSchema
          .prefault("10s")
          .refine(
            (milliseconds) => milliseconds > 0 && milliseconds <= MAX_INTERVAL_MS,
            "Must be above 0 and at most 24d.",
          ),
        /** Share of new traces that are sampled, from 0 to 1; a caller's sampling decision is kept. */
        sampleRatio: z.number().min(0).max(1).default(1),
      })
      .optional(),
    /** The Prometheus endpoint `GET /metrics` on a port of its own, never the service port; always on. */
    prometheus: z
      .object({
        /** Port of the endpoint; `0` picks a free one. */
        port: z.number().int().min(0).max(65_535).default(9464),
        /** Address the endpoint listens on; every address unless set, e.g. `127.0.0.1` on a developer's machine. */
        host: z.string().min(1).default("0.0.0.0"),
      })
      .prefault({}),
  })
  .prefault({});
