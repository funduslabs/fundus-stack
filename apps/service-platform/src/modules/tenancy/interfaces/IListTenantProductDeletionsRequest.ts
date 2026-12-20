import type { z } from "zod";
import type { listTenantProductDeletionsQuerySchema } from "../schemas/listTenantProductDeletionsQuerySchema.ts";

/**
 * What `listTenantProductDeletionsHandler` reads from the request.
 */
export interface IListTenantProductDeletionsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTenantProductDeletionsQuerySchema>;
}
