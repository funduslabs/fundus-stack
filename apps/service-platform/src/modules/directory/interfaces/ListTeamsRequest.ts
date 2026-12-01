import type { z } from "zod";
import type { listTeamsQuerySchema } from "../schemas/listTeamsQuerySchema.ts";

/**
 * What `listTeamsHandler` reads from the request.
 */
export interface ListTeamsRequest {
  /** The validated query parameters. */
  readonly query: z.output<typeof listTeamsQuerySchema>;
}
