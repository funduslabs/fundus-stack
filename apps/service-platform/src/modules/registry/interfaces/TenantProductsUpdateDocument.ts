import type { z } from "zod";
import type { tenantProductsUpdateDocumentSchema } from "../schemas/tenantProductsUpdateDocumentSchema.ts";

/**
 * The request document of `updateTenantProduct`.
 */
export type TenantProductsUpdateDocument = z.output<typeof tenantProductsUpdateDocumentSchema>;
