import type { z } from "zod";
import type { listTeamRolesPathSchema } from "../schemas/listTeamRolesPathSchema.ts";
import type { listTeamRolesQuerySchema } from "../schemas/listTeamRolesQuerySchema.ts";

/**
 * What `listTeamRolesHandler` reads from the request.
 */
export interface ListTeamRolesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listTeamRolesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listTeamRolesQuerySchema>;
}
