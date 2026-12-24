import type { z } from "zod";
import type { demoTenantsCreateDocumentSchema } from "../schemas/demoTenantsCreateDocumentSchema.ts";

/**
 * The OpenAPI component `DemoTenantsCreateDocument`, as its zod schema outputs it.
 */
export type IDemoTenantsCreateDocument = z.infer<typeof demoTenantsCreateDocumentSchema>;
