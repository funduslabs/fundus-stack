import type { z } from "zod";
import type { addUserPermissionsPathSchema } from "../schemas/addUserPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addUserPermissionsHandler` reads from the request.
 */
export interface AddUserPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addUserPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
}
