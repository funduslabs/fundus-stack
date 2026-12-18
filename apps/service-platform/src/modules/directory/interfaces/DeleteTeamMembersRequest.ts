import type { z } from "zod";
import type { deleteTeamMembersPathSchema } from "../schemas/deleteTeamMembersPathSchema.ts";
import type { toManySchema } from "../../../schemas/toManySchema.ts";

/**
 * What `deleteTeamMembersHandler` reads from the request.
 */
export interface DeleteTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof toManySchema>;
}
