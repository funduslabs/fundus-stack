import type { z } from "zod";
import type { listUserPermissionsPathSchema } from "../schemas/listUserPermissionsPathSchema.ts";

/**
 * What `listUserPermissionsHandler` reads from the request.
 */
export interface ListUserPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listUserPermissionsPathSchema>;
}
