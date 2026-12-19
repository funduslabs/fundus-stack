import type { z } from "zod";
import type { listUsersQuerySchema } from "../schemas/listUsersQuerySchema.ts";

/**
 * What `listUsersHandler` reads from the request.
 */
export interface IListUsersRequest {
  /** The validated query parameters. */
  readonly query: z.infer<typeof listUsersQuerySchema>;
}
