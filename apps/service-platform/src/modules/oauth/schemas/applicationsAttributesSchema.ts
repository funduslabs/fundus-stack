import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `ApplicationsAttributes`.
 */
export const applicationsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  clientName: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  clientUri: z.url().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  logoUri: z.url().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  redirectUris: z.array(z.url()).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  softwareId: z.string().nullable().optional(),
  status: z.enum(["active", "blocked"]).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  registeredAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastUsedAt: timestampSchema.nullable().optional(),
});
