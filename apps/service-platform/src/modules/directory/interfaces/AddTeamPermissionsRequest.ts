import type { z } from "zod";
import type { addTeamPermissionsPathSchema } from "../schemas/addTeamPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `addTeamPermissionsHandler` reads from the request.
 */
export interface AddTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addTeamPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
}
