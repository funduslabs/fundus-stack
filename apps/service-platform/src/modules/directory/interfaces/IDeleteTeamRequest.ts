import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteTeamPathSchema } from "../schemas/deleteTeamPathSchema.ts";
import type { deleteTeamHeadersSchema } from "../schemas/deleteTeamHeadersSchema.ts";

/**
 * What `deleteTeamHandler` reads from the request.
 */
export interface IDeleteTeamRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteTeamPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteTeamHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
