import type { z } from "zod";
import type { getTeamPathSchema } from "../schemas/getTeamPathSchema.ts";
import type { getTeamQuerySchema } from "../schemas/getTeamQuerySchema.ts";

/**
 * What `getTeamHandler` reads from the request.
 */
export interface GetTeamRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getTeamPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getTeamQuerySchema>;
}
