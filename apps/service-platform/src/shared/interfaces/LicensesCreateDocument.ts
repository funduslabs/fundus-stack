import type { z } from "zod";
import type { licensesCreateDocumentSchema } from "../schemas/licensesCreateDocumentSchema.ts";

/**
 * The OpenAPI component `LicensesCreateDocument`, as its zod schema outputs it.
 */
export type LicensesCreateDocument = z.output<typeof licensesCreateDocumentSchema>;
