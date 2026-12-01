import type { z } from "zod";
import type { listRoleAssigneesPathSchema } from "../schemas/listRoleAssigneesPathSchema.ts";
import type { listRoleAssigneesQuerySchema } from "../schemas/listRoleAssigneesQuerySchema.ts";

/**
 * What `listRoleAssigneesHandler` reads from the request.
 */
export interface ListRoleAssigneesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listRoleAssigneesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listRoleAssigneesQuerySchema>;
}
