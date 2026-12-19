import type { z } from "zod";
import type { getPermissionPathSchema } from "../schemas/getPermissionPathSchema.ts";
import type { getPermissionQuerySchema } from "../schemas/getPermissionQuerySchema.ts";

/**
 * What `getPermissionHandler` reads from the request.
 */
export interface IGetPermissionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getPermissionPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getPermissionQuerySchema>;
}
