import type { z } from "zod";
import type { licensesUpdateDocumentSchema } from "../schemas/licensesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `LicensesUpdateDocument`, as its zod schema outputs it.
 */
export type LicensesUpdateDocument = z.output<typeof licensesUpdateDocumentSchema>;
