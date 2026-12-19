import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamRolesPathSchema } from "../schemas/deleteTeamRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteTeamRolesHandler` reads from the request.
 */
export interface IDeleteTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteTeamRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
