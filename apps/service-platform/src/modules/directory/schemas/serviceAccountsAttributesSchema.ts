import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsAttributes`.
 */
export const serviceAccountsAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  /**
   * Optional; the account is suspended when it expires.
   */
  expiresAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
