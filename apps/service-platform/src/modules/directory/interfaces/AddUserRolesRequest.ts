import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { addUserRolesPathSchema } from "../schemas/addUserRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addUserRolesHandler` reads from the request.
 */
export interface AddUserRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addUserRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
