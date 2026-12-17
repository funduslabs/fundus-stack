import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { removeTeamPermissionsPathSchema } from "../schemas/removeTeamPermissionsPathSchema.ts";
import type { permissionLinkageDocumentSchema } from "../../../shared/schemas/permissionLinkageDocumentSchema.ts";

/**
 * What `removeTeamPermissionsHandler` reads from the request.
 */
export interface RemoveTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeTeamPermissionsPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof permissionLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
