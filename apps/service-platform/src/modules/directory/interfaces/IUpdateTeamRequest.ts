import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { updateTeamPathSchema } from "../schemas/updateTeamPathSchema.ts";
import type { updateTeamHeadersSchema } from "../schemas/updateTeamHeadersSchema.ts";
import type { teamsUpdateDocumentSchema } from "../schemas/teamsUpdateDocumentSchema.ts";

/**
 * What `updateTeamHandler` reads from the request.
 */
export interface IUpdateTeamRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateTeamPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateTeamHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof teamsUpdateDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
