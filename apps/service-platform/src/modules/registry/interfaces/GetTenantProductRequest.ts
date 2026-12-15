import type { z } from "zod";
import type { getTenantProductQuerySchema } from "../schemas/getTenantProductQuerySchema.ts";
import type { tenantProductPathSchema } from "../schemas/tenantProductPathSchema.ts";

/**
 * What `getTenantProductHandler` reads from the request.
 */
export interface GetTenantProductRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof tenantProductPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getTenantProductQuerySchema>;
}
