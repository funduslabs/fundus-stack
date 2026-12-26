import { z } from "zod";
import { tlsFilesSchema } from "@fundusstack/server-sdk/mtls";

/** HTTP behaviour of the routes and the error handler. */
export const httpConfigSchema = z
  .object({
    /** Validate every handler result against the documented response schema (on in tests, off in production). */
    shouldValidateResponses: z.boolean().default(false),
    /** Renamed to `shouldValidateResponses`. */
    validateResponses: z
      .never({
        error: "platform.http.validateResponses is renamed: set platform.http.shouldValidateResponses.",
      })
      .optional(),
    /** Addresses of reverse proxies whose `X-Forwarded-For` is trusted for the client address. */
    trustedProxies: z.array(z.string().min(1)).default([]),
    /**
     * Mutual TLS inside the installation: the platform's certificate, its
     * key and the internal authority, as files that are read again when
     * they change. With it the platform serves only HTTPS, answers no
     * request without a client certificate of the internal authority but
     * its health checks, and calls the products over mutual TLS only.
     */
    tls: tlsFilesSchema.optional(),
  })
  .prefault({});
