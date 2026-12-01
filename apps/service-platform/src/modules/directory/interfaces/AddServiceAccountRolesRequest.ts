import type { z } from "zod";
import type { addServiceAccountRolesPathSchema } from "../schemas/addServiceAccountRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `addServiceAccountRolesHandler` reads from the request.
 */
export interface AddServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addServiceAccountRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
}
