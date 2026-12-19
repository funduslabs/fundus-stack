import type { z } from "zod";
import type { deleteUserApplicationHeadersSchema } from "../schemas/deleteUserApplicationHeadersSchema.ts";
import type { deleteUserApplicationPathSchema } from "../schemas/deleteUserApplicationPathSchema.ts";

/**
 * What `deleteUserApplicationHandler` reads from the request.
 */
export interface IDeleteUserApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserApplicationPathSchema>;
  /** The validated headers. */
  readonly headers: z.infer<typeof deleteUserApplicationHeadersSchema>;
}
