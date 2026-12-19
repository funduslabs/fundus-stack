import type { z } from "zod";
import type { listPermissionsQuerySchema } from "../schemas/listPermissionsQuerySchema.ts";

/**
 * What `listPermissionsHandler` reads from the request.
 */
export interface IListPermissionsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listPermissionsQuerySchema>;
}
