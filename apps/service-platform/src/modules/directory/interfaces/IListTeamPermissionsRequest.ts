import type { z } from "zod";
import type { listTeamPermissionsPathSchema } from "../schemas/listTeamPermissionsPathSchema.ts";
import type { listTeamPermissionsQuerySchema } from "../schemas/listTeamPermissionsQuerySchema.ts";

/**
 * What `listTeamPermissionsHandler` reads from the request.
 */
export interface IListTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof listTeamPermissionsPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTeamPermissionsQuerySchema>;
}
