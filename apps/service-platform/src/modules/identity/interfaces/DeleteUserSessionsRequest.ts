import type { z } from "zod";
import type { deleteUserSessionsPathSchema } from "../schemas/deleteUserSessionsPathSchema.ts";

/**
 * What `deleteUserSessionsHandler` reads from the request.
 */
export interface DeleteUserSessionsRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteUserSessionsPathSchema>;
}
