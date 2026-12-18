import type { z } from "zod";
import type { deleteUserApplicationHeadersSchema } from "../schemas/deleteUserApplicationHeadersSchema.ts";
import type { deleteUserApplicationPathSchema } from "../schemas/deleteUserApplicationPathSchema.ts";

/**
 * What `deleteUserApplicationHandler` reads from the request.
 */
export interface DeleteUserApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteUserApplicationPathSchema>;
  /** The validated headers. */
  readonly headers: z.output<typeof deleteUserApplicationHeadersSchema>;
}
