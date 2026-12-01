import type { z } from "zod";
import type { removeTeamRolesPathSchema } from "../schemas/removeTeamRolesPathSchema.ts";
import type { roleLinkageDocumentSchema } from "../schemas/roleLinkageDocumentSchema.ts";

/**
 * What `removeTeamRolesHandler` reads from the request.
 */
export interface RemoveTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeTeamRolesPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof roleLinkageDocumentSchema>;
}
