import { z } from "zod";
import { teamsSchema } from "./teamsSchema.ts";

/**
 * The OpenAPI component `TeamsDocument`.
 */
export const teamsDocumentSchema = z.object({
  data: teamsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
