import type { z } from "zod";
import type { deleteUserSessionsPathSchema } from "../schemas/deleteUserSessionsPathSchema.ts";

/**
 * What `deleteUserSessionsHandler` reads from the request.
 */
export interface IDeleteUserSessionsRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserSessionsPathSchema>;
}
