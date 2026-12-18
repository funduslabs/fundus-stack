import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamRolesPathSchema } from "../schemas/deleteTeamRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteTeamRolesHandler` reads from the request.
 */
export interface DeleteTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteTeamRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
