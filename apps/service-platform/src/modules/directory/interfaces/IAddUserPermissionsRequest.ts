import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addUserPermissionsPathSchema } from "../schemas/addUserPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addUserPermissionsHandler` reads from the request.
 */
export interface IAddUserPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addUserPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
