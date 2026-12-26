import type { z } from "zod";
import type { manifestObjectSchema } from "../schemas/manifestObjectSchema.ts";

/**
 * A manifest whose members are each valid, before the rules across its
 * members are checked.
 */
export type IParsedManifest = z.infer<typeof manifestObjectSchema>;
