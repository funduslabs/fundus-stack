import type { z } from "zod";
import type { listTeamMembersPathSchema } from "../schemas/listTeamMembersPathSchema.ts";
import type { listTeamMembersQuerySchema } from "../schemas/listTeamMembersQuerySchema.ts";

/**
 * What `listTeamMembersHandler` reads from the request.
 */
export interface ListTeamMembersRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listTeamMembersPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listTeamMembersQuerySchema>;
}
