import type { z } from "zod";
import type { listUserRolesPathSchema } from "../schemas/listUserRolesPathSchema.ts";
import type { listUserRolesQuerySchema } from "../schemas/listUserRolesQuerySchema.ts";

/**
 * What `listUserRolesHandler` reads from the request.
 */
export interface ListUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserRolesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listUserRolesQuerySchema>;
}
