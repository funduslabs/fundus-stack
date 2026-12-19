import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addUserRolesPathSchema } from "../schemas/addUserRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addUserRolesHandler` reads from the request.
 */
export interface IAddUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addUserRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
