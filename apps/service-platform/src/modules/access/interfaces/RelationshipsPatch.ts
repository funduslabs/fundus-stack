import type { z } from "zod";
import type { relationshipsPatchSchema } from "../schemas/relationshipsPatchSchema.ts";

/**
 * The OpenAPI component `RelationshipsPatch`, as its zod schema outputs it.
 */
export type RelationshipsPatch = z.output<typeof relationshipsPatchSchema>;
