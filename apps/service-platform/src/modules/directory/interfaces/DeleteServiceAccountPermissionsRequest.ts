import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountPermissionsPathSchema } from "../schemas/deleteServiceAccountPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `deleteServiceAccountPermissionsHandler` reads from the request.
 */
export interface DeleteServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteServiceAccountPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
