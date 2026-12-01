import type { z } from "zod";
import type { addTeamMembersPathSchema } from "../schemas/addTeamMembersPathSchema.ts";
import type { toManySchema } from "../../../shared/schemas/toManySchema.ts";

/**
 * What `addTeamMembersHandler` reads from the request.
 */
export interface AddTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof addTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof toManySchema>;
}
