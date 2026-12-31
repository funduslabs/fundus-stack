import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

/**
 * The OpenAPI component `AddressCertificateAuthoritiesAttributes`.
 */
export const addressCertificateAuthoritiesAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  service: z.string().optional(),
  origin: z.url().max(2048).optional(),
  certificateAuthority: z.string().min(1).max(65536).nullable().optional(),
  isBlocked: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
