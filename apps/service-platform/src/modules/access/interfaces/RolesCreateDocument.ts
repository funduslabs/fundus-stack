import type { z } from "zod";
import type { rolesCreateDocumentSchema } from "../schemas/rolesCreateDocumentSchema.ts";

/**
 * The OpenAPI component `RolesCreateDocument`, as its zod schema outputs it.
 */
export type RolesCreateDocument = z.output<typeof rolesCreateDocumentSchema>;
