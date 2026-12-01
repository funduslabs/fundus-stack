import type { z } from "zod";
import type { tenantsUpdateDocumentSchema } from "../schemas/tenantsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `TenantsUpdateDocument`, as its zod schema outputs it.
 */
export type TenantsUpdateDocument = z.output<typeof tenantsUpdateDocumentSchema>;
