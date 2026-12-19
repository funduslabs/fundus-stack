import type { z } from "zod";
import type { listTenantProductsQuerySchema } from "../schemas/listTenantProductsQuerySchema.ts";

/**
 * The validated query parameters of `listTenantProducts`.
 */
export type IListTenantProductsQuery = z.infer<typeof listTenantProductsQuerySchema>;
