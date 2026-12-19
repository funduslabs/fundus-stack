import type { z } from "zod";
import type { deleteRelationshipsQuerySchema } from "../schemas/deleteRelationshipsQuerySchema.ts";

/**
 * The validated query parameters of `deleteRelationships`.
 */
export type IDeleteRelationshipsQuery = z.infer<typeof deleteRelationshipsQuerySchema>;
