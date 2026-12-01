import type { z } from "zod";
import type { updateUserPathSchema } from "../schemas/updateUserPathSchema.ts";
import type { updateUserHeadersSchema } from "../schemas/updateUserHeadersSchema.ts";
import type { usersUpdateDocumentSchema } from "../schemas/usersUpdateDocumentSchema.ts";

/**
 * What `updateUserHandler` reads from the request.
 */
export interface UpdateUserRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateUserPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateUserHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof usersUpdateDocumentSchema>;
}
