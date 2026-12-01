import type { z } from "zod";
import type { removeUserPermissionsPathSchema } from "../schemas/removeUserPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `removeUserPermissionsHandler` reads from the request.
 */
export interface RemoveUserPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeUserPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
}
