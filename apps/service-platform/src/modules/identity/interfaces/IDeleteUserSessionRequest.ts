import type { z } from "zod";
import type { deleteUserSessionHeadersSchema } from "../schemas/deleteUserSessionHeadersSchema.ts";
import type { deleteUserSessionPathSchema } from "../schemas/deleteUserSessionPathSchema.ts";

/**
 * What `deleteUserSessionHandler` reads from the request.
 */
export interface IDeleteUserSessionRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserSessionPathSchema>;
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteUserSessionHeadersSchema>;
}
