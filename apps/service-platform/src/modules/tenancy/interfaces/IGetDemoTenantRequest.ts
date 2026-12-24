import type { z } from "zod";
import type { getDemoTenantPathSchema } from "../schemas/getDemoTenantPathSchema.ts";
import type { getDemoTenantQuerySchema } from "../schemas/getDemoTenantQuerySchema.ts";

/**
 * What `getDemoTenantHandler` reads from the request.
 */
export interface IGetDemoTenantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getDemoTenantPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getDemoTenantQuerySchema>;
}
