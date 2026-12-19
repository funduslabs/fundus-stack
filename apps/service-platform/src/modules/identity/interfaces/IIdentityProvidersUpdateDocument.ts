import type { z } from "zod";
import type { identityProvidersUpdateDocumentSchema } from "../schemas/identityProvidersUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersUpdateDocument`, as its zod schema outputs it.
 */
export type IIdentityProvidersUpdateDocument = z.infer<typeof identityProvidersUpdateDocumentSchema>;
