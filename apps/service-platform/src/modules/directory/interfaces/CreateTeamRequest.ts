import type { z } from "zod";
import type { createTeamHeadersSchema } from "../schemas/createTeamHeadersSchema.ts";
import type { teamsCreateDocumentSchema } from "../schemas/teamsCreateDocumentSchema.ts";

/**
 * What `createTeamHandler` reads from the request.
 */
export interface CreateTeamRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createTeamHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof teamsCreateDocumentSchema>;
}
