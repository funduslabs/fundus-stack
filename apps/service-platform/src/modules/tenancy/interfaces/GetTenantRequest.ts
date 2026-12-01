import type { z } from "zod";
import type { getTenantPathSchema } from "../schemas/getTenantPathSchema.ts";
import type { getTenantQuerySchema } from "../schemas/getTenantQuerySchema.ts";

/**
 * What `getTenantHandler` reads from the request.
 */
export interface GetTenantRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getTenantPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getTenantQuerySchema>;
}
