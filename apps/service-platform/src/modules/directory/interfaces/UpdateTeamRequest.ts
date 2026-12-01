import type { z } from "zod";
import type { updateTeamPathSchema } from "../schemas/updateTeamPathSchema.ts";
import type { updateTeamHeadersSchema } from "../schemas/updateTeamHeadersSchema.ts";
import type { teamsUpdateDocumentSchema } from "../schemas/teamsUpdateDocumentSchema.ts";

/**
 * What `updateTeamHandler` reads from the request.
 */
export interface UpdateTeamRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateTeamPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateTeamHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof teamsUpdateDocumentSchema>;
}
