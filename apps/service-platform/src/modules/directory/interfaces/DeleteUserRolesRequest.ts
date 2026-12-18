import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteUserRolesPathSchema } from "../schemas/deleteUserRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteUserRolesHandler` reads from the request.
 */
export interface DeleteUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteUserRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
