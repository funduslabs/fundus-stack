import type { z } from "zod";
import type { removeUserRolesPathSchema } from "../schemas/removeUserRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `removeUserRolesHandler` reads from the request.
 */
export interface RemoveUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeUserRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
}
