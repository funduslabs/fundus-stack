import { z } from "zod";

/**
 * Query parameters of `getApplication` (GET /organization/applications/{id}).
 */
export const getApplicationQuerySchema = z.object({
  "fields[applications]": z.string().optional(),
});
