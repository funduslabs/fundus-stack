import type { z } from "zod";
import type { listTeamPermissionsPathSchema } from "../schemas/listTeamPermissionsPathSchema.ts";

/**
 * What `listTeamPermissionsHandler` reads from the request.
 */
export interface ListTeamPermissionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listTeamPermissionsPathSchema>;
}
