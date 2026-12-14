import { z } from "zod";

/**
 * Header parameters of `createRelationshipUpdate` (POST /authz/relationship-updates).
 */
export const createRelationshipUpdateHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
