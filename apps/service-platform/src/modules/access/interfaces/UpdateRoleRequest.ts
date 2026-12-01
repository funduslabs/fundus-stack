import type { z } from "zod";
import type { updateRolePathSchema } from "../schemas/updateRolePathSchema.ts";
import type { updateRoleHeadersSchema } from "../schemas/updateRoleHeadersSchema.ts";
import type { rolesUpdateDocumentSchema } from "../schemas/rolesUpdateDocumentSchema.ts";

/**
 * What `updateRoleHandler` reads from the request.
 */
export interface UpdateRoleRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateRolePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateRoleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof rolesUpdateDocumentSchema>;
}
