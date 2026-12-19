import type { z } from "zod";
import type { listRoleAssigneesPathSchema } from "../schemas/listRoleAssigneesPathSchema.ts";
import type { listRoleAssigneesQuerySchema } from "../schemas/listRoleAssigneesQuerySchema.ts";

/**
 * What `listRoleAssigneesHandler` reads from the request.
 */
export interface IListRoleAssigneesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listRoleAssigneesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listRoleAssigneesQuerySchema>;
}
