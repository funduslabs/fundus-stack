import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { addServiceAccountPermissionsPathSchema } from "../schemas/addServiceAccountPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addServiceAccountPermissionsHandler` reads from the request.
 */
export interface AddServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addServiceAccountPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
