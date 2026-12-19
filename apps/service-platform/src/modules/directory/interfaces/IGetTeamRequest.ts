import type { z } from "zod";
import type { getTeamPathSchema } from "../schemas/getTeamPathSchema.ts";
import type { getTeamQuerySchema } from "../schemas/getTeamQuerySchema.ts";

/**
 * What `getTeamHandler` reads from the request.
 */
export interface IGetTeamRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof getTeamPathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getTeamQuerySchema>;
}
