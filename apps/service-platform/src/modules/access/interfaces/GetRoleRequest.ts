import type { z } from "zod";
import type { getRolePathSchema } from "../schemas/getRolePathSchema.ts";
import type { getRoleQuerySchema } from "../schemas/getRoleQuerySchema.ts";

/**
 * What `getRoleHandler` reads from the request.
 */
export interface GetRoleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getRolePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getRoleQuerySchema>;
}
