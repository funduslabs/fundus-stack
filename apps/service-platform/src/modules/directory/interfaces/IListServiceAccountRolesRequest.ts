import type { z } from "zod";
import type { listServiceAccountRolesPathSchema } from "../schemas/listServiceAccountRolesPathSchema.ts";
import type { listServiceAccountRolesQuerySchema } from "../schemas/listServiceAccountRolesQuerySchema.ts";

/**
 * What `listServiceAccountRolesHandler` reads from the request.
 */
export interface IListServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listServiceAccountRolesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listServiceAccountRolesQuerySchema>;
}
