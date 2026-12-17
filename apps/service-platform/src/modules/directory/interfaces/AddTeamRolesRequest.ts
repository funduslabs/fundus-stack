import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { addTeamRolesPathSchema } from "../schemas/addTeamRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addTeamRolesHandler` reads from the request.
 */
export interface AddTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addTeamRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
