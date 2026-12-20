import { z } from "zod";

/**
 * Query parameters of `getLocalModule` (GET /auth/local-modules/{id}).
 */
export const getLocalModuleQuerySchema = z.object({
  "fields[local-modules]": z.string().optional(),
});
