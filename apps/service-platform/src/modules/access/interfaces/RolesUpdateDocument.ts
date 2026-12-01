import type { z } from "zod";
import type { rolesUpdateDocumentSchema } from "../schemas/rolesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `RolesUpdateDocument`, as its zod schema outputs it.
 */
export type RolesUpdateDocument = z.output<typeof rolesUpdateDocumentSchema>;
