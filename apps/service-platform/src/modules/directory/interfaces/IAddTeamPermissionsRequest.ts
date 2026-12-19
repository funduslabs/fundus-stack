import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addTeamPermissionsPathSchema } from "../schemas/addTeamPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addTeamPermissionsHandler` reads from the request.
 */
export interface IAddTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addTeamPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
