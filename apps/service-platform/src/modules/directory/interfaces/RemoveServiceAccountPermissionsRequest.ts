import type { z } from "zod";
import type { removeServiceAccountPermissionsPathSchema } from "../schemas/removeServiceAccountPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `removeServiceAccountPermissionsHandler` reads from the request.
 */
export interface RemoveServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeServiceAccountPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
}
