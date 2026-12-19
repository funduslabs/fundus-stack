import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addServiceAccountPermissionsPathSchema } from "../schemas/addServiceAccountPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addServiceAccountPermissionsHandler` reads from the request.
 */
export interface IAddServiceAccountPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addServiceAccountPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
