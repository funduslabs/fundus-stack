import type { z } from "zod";
import type { listTeamsQuerySchema } from "../schemas/listTeamsQuerySchema.ts";

/**
 * What `listTeamsHandler` reads from the request.
 */
export interface IListTeamsRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listTeamsQuerySchema>;
}
