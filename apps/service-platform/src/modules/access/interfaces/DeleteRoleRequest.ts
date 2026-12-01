import type { z } from "zod";
import type { deleteRolePathSchema } from "../schemas/deleteRolePathSchema.ts";
import type { deleteRoleHeadersSchema } from "../schemas/deleteRoleHeadersSchema.ts";

/**
 * What `deleteRoleHandler` reads from the request.
 */
export interface DeleteRoleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteRolePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteRoleHeadersSchema>;
}
