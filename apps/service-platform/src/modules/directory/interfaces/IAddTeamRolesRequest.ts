import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addTeamRolesPathSchema } from "../schemas/addTeamRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addTeamRolesHandler` reads from the request.
 */
export interface IAddTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addTeamRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
