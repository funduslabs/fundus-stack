import type { z } from "zod";
import type { listRelationshipsQuerySchema } from "../schemas/listRelationshipsQuerySchema.ts";

/**
 * The validated query parameters of `listRelationships`.
 */
export type ListRelationshipsQuery = z.output<typeof listRelationshipsQuerySchema>;
