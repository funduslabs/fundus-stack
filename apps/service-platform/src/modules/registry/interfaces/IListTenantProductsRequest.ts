import type { z } from "zod";
import type { listTenantProductsPathSchema } from "../schemas/listTenantProductsPathSchema.ts";
import type { listTenantProductsQuerySchema } from "../schemas/listTenantProductsQuerySchema.ts";

/**
 * What `listTenantProductsHandler` reads from the request.
 */
export interface IListTenantProductsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listTenantProductsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTenantProductsQuerySchema>;
}
