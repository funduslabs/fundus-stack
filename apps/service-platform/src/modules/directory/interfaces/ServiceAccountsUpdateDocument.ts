import type { z } from "zod";
import type { serviceAccountsUpdateDocumentSchema } from "../schemas/serviceAccountsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsUpdateDocument`, as its zod schema outputs it.
 */
export type ServiceAccountsUpdateDocument = z.output<typeof serviceAccountsUpdateDocumentSchema>;
