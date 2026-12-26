import { z } from "zod";
import type { IRelationship } from "../interfaces/IRelationship.ts";

/**
 * zod schema of a `relationships` resource as the relationship it
 * describes; its `id`, which repeats its attributes, is dropped.
 */
export const relationshipSchema: z.ZodType<IRelationship> = z.object({
  resource: z.string(),
  relation: z.string(),
  subject: z.string(),
  expiresAt: z.string().exactOptional(),
});
