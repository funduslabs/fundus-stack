import { tlsFilesSchema } from "../../mtls/schemas/tlsFilesSchema.ts";
import { z } from "zod";

/**
 * zod schema of the section of `fundus.config.yaml` that configures a static
 * server: the directory of the build, the port, the app shell and the files
 * that never change, and the TLS files of mutual TLS with the internal
 * authority.
 */
export const staticServerConfigSchema: z.ZodObject<{
  logLevel: z.ZodDefault<z.ZodEnum<{ debug: "debug"; info: "info"; warn: "warn"; error: "error" }>>;
  directory: z.ZodString;
  port: z.ZodDefault<z.ZodNumber>;
  host: z.ZodOptional<z.ZodString>;
  fallback: z.ZodOptional<z.ZodString>;
  immutablePrefix: z.ZodOptional<z.ZodString>;
  tls: z.ZodOptional<typeof tlsFilesSchema>;
}> = z.object({
  /** Minimum level of the JSON log lines. */
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
  /** The directory of the build. */
  directory: z.string().min(1),
  /** The port it listens on. */
  port: z.number().int().min(1).max(65_535).default(8080),
  /** The address it listens on; all addresses when absent. */
  host: z.string().min(1).optional(),
  /**
   * The file of the app shell, relative to `directory` (`index.html`): the
   * answer to every path without a file, so the router of the app handles
   * it. Without it such a path is `404`.
   */
  fallback: z.string().min(1).optional(),
  /**
   * The path below which every file has a content hash in its name
   * (`/static/`): cached for good, and a missing file there is `404`, never
   * the app shell.
   */
  immutablePrefix: z.string().startsWith("/").optional(),
  /**
   * Mutual TLS with the internal authority: the server's certificate, its key
   * and the authority of its clients, read again when they change. With it
   * the server serves only HTTPS and answers only clients with a certificate
   * of that authority, but its health checks.
   */
  tls: tlsFilesSchema.optional(),
});
