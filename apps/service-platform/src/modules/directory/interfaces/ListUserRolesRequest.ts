import type { z } from "zod";
import type { listUserRolesPathSchema } from "../schemas/listUserRolesPathSchema.ts";

/**
 * What `listUserRolesHandler` reads from the request.
 */
export interface ListUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserRolesPathSchema>;
}
