import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamPermissionsPathSchema } from "../schemas/deleteTeamPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `deleteTeamPermissionsHandler` reads from the request.
 */
export interface IDeleteTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteTeamPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
