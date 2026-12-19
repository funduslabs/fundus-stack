import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteUserRolesPathSchema } from "../schemas/deleteUserRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteUserRolesHandler` reads from the request.
 */
export interface IDeleteUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
