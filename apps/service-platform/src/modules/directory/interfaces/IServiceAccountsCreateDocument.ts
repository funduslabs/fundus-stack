import type { z } from "zod";
import type { serviceAccountsCreateDocumentSchema } from "../schemas/serviceAccountsCreateDocumentSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsCreateDocument`, as its zod schema outputs it.
 */
export type IServiceAccountsCreateDocument = z.infer<typeof serviceAccountsCreateDocumentSchema>;
