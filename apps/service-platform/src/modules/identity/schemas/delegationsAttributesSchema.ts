import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `DelegationsAttributes`.
 */
export const delegationsAttributesSchema = z.object({
  /**
   * Slug of the service of the installation that may act for you.
   *
   * @example "notes"
   */
  service: z.string().min(1).optional(),
  /**
   * Slugs of the services the service may call for you; `platform` for the platform.
   */
  receivers: z.array(z.string().min(1)).min(1).max(20).optional(),
  /**
   * When the delegation ends by itself; at most 90 days after it was created.
   */
  expiresAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
});
