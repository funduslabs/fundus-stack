import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteUserPermissionsPathSchema } from "../schemas/deleteUserPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `deleteUserPermissionsHandler` reads from the request.
 */
export interface IDeleteUserPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
