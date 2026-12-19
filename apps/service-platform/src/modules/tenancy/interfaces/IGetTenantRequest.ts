import type { z } from "zod";
import type { getTenantPathSchema } from "../schemas/getTenantPathSchema.ts";
import type { getTenantQuerySchema } from "../schemas/getTenantQuerySchema.ts";

/**
 * What `getTenantHandler` reads from the request.
 */
export interface IGetTenantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getTenantPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getTenantQuerySchema>;
}
