import type { z } from "zod";
import type { removeServiceAccountRolesPathSchema } from "../schemas/removeServiceAccountRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `removeServiceAccountRolesHandler` reads from the request.
 */
export interface RemoveServiceAccountRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeServiceAccountRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
}
