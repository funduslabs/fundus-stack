import type { z } from "zod";
import type { listPermissionAssigneesPathSchema } from "../schemas/listPermissionAssigneesPathSchema.ts";
import type { listPermissionAssigneesQuerySchema } from "../schemas/listPermissionAssigneesQuerySchema.ts";

/**
 * What `listPermissionAssigneesHandler` reads from the request.
 */
export interface IListPermissionAssigneesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listPermissionAssigneesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listPermissionAssigneesQuerySchema>;
}
