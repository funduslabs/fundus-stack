import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `RecoveryCodeSetsAttributes`.
 */
export const recoveryCodeSetsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  remaining: z.int().min(0).max(10).optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
