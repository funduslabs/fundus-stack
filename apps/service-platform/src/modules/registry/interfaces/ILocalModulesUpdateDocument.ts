import type { z } from "zod";
import type { localModulesUpdateDocumentSchema } from "../schemas/localModulesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `LocalModulesUpdateDocument`, as its zod schema outputs it.
 */
export type ILocalModulesUpdateDocument = z.infer<typeof localModulesUpdateDocumentSchema>;
