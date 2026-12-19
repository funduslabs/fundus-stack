import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { addServiceAccountRolesPathSchema } from "../schemas/addServiceAccountRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addServiceAccountRolesHandler` reads from the request.
 */
export interface IAddServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof addServiceAccountRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof roleLinkageDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
