import type { z } from "zod";
import type { listTenantsQuerySchema } from "../schemas/listTenantsQuerySchema.ts";

/**
 * What `listTenantsHandler` reads from the request.
 */
export interface IListTenantsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTenantsQuerySchema>;
}
