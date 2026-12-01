import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `AuthorizedApplicationAccess`.
 */
export const authorizedApplicationAccessSchema = z.object({
  /**
   * Product slug the application may act in as the user.
   *
   * @example "mcp-gateway"
   */
  product: z.string(),
  authorizedAt: timestampSchema,
  lastUsedAt: timestampSchema.nullable().optional(),
});
