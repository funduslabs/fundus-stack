import type { z } from "zod";
import type { teamsUpdateDocumentSchema } from "../schemas/teamsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `TeamsUpdateDocument`, as its zod schema outputs it.
 */
export type ITeamsUpdateDocument = z.infer<typeof teamsUpdateDocumentSchema>;
