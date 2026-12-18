import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteServiceAccountRolesPathSchema } from "../schemas/deleteServiceAccountRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `deleteServiceAccountRolesHandler` reads from the request.
 */
export interface DeleteServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteServiceAccountRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
