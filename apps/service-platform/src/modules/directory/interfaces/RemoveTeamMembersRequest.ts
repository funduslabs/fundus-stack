import type { z } from "zod";
import type { removeTeamMembersPathSchema } from "../schemas/removeTeamMembersPathSchema.ts";
import type { toManySchema } from "../../../shared/schemas/toManySchema.ts";

/**
 * What `removeTeamMembersHandler` reads from the request.
 */
export interface RemoveTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof removeTeamMembersPathSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof toManySchema>;
}
