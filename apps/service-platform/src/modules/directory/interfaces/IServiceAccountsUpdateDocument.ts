import type { z } from "zod";
import type { serviceAccountsUpdateDocumentSchema } from "../schemas/serviceAccountsUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsUpdateDocument`, as its zod schema outputs it.
 */
export type IServiceAccountsUpdateDocument = z.infer<typeof serviceAccountsUpdateDocumentSchema>;
