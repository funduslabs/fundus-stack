import type { z } from "zod";
import type { getPermissionPathSchema } from "../schemas/getPermissionPathSchema.ts";
import type { getPermissionQuerySchema } from "../schemas/getPermissionQuerySchema.ts";

/**
 * What `getPermissionHandler` reads from the request.
 */
export interface GetPermissionRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getPermissionPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getPermissionQuerySchema>;
}
