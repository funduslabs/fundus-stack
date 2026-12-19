import type { z } from "zod";
import type { deleteRolePathSchema } from "../schemas/deleteRolePathSchema.ts";
import type { deleteRoleHeadersSchema } from "../schemas/deleteRoleHeadersSchema.ts";

/**
 * What `deleteRoleHandler` reads from the request.
 */
export interface IDeleteRoleRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteRolePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteRoleHeadersSchema>;
}
