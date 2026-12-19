import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountRolesPathSchema } from "../schemas/deleteServiceAccountRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteServiceAccountRolesHandler` reads from the request.
 */
export interface IDeleteServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteServiceAccountRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
