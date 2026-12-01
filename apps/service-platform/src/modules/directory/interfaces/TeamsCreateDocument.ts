import type { z } from "zod";
import type { teamsCreateDocumentSchema } from "../schemas/teamsCreateDocumentSchema.ts";

/**
 * The OpenAPI component `TeamsCreateDocument`, as its zod schema outputs it.
 */
export type TeamsCreateDocument = z.output<typeof teamsCreateDocumentSchema>;
