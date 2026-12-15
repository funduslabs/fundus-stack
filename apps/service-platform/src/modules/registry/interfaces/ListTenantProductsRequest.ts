import type { z } from "zod";
import type { listTenantProductsPathSchema } from "../schemas/listTenantProductsPathSchema.ts";
import type { listTenantProductsQuerySchema } from "../schemas/listTenantProductsQuerySchema.ts";

/**
 * What `listTenantProductsHandler` reads from the request.
 */
export interface ListTenantProductsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listTenantProductsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listTenantProductsQuerySchema>;
}
