import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamPermissionsPathSchema } from "../schemas/deleteTeamPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `deleteTeamPermissionsHandler` reads from the request.
 */
export interface DeleteTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteTeamPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
