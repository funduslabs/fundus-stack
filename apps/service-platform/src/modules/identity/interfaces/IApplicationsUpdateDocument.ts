import type { z } from "zod";
import type { applicationsUpdateDocumentSchema } from "../schemas/applicationsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `ApplicationsUpdateDocument`, as its zod schema outputs it.
 */
export type IApplicationsUpdateDocument = z.infer<typeof applicationsUpdateDocumentSchema>;
