import type { z } from "zod";
import type { demoTenantsUpdateDocumentSchema } from "../schemas/demoTenantsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `DemoTenantsUpdateDocument`, as its zod schema outputs it.
 */
export type IDemoTenantsUpdateDocument = z.infer<typeof demoTenantsUpdateDocumentSchema>;
