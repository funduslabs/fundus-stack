import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `PersonalAccessTokensAttributes`.
 */
export const personalAccessTokensAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  /**
   * Optional; no expiry when null.
   */
  expiresAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  lastUsedAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
