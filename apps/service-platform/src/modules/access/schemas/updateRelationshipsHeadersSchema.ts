import { z } from "zod";

/**
 * Header parameters of `updateRelationships` (PATCH /authz/relationships).
 */
export const updateRelationshipsHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
