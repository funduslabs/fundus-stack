import type { z } from "zod";
import type { deleteTeamMembersPathSchema } from "../schemas/deleteTeamMembersPathSchema.ts";
import type { toManySchema } from "../../../schemas/toManySchema.ts";

/**
 * What `deleteTeamMembersHandler` reads from the request.
 */
export interface IDeleteTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof toManySchema>;
}
