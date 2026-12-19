import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountPermissionsPathSchema } from "../schemas/deleteServiceAccountPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `deleteServiceAccountPermissionsHandler` reads from the request.
 */
export interface IDeleteServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteServiceAccountPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
