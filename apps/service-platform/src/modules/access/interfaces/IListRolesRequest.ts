import type { z } from "zod";
import type { listRolesQuerySchema } from "../schemas/listRolesQuerySchema.ts";

/**
 * What `listRolesHandler` reads from the request.
 */
export interface IListRolesRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listRolesQuerySchema>;
}
