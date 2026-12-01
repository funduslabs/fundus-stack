import { z } from "zod";

/**
 * Header parameters of `createRole` (POST /organization/roles).
 */
export const createRoleHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
