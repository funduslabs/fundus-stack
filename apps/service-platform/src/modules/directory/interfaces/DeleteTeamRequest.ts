import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamPathSchema } from "../schemas/deleteTeamPathSchema.ts";
import type { deleteTeamHeadersSchema } from "../schemas/deleteTeamHeadersSchema.ts";

/**
 * What `deleteTeamHandler` reads from the request.
 */
export interface DeleteTeamRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteTeamPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteTeamHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
