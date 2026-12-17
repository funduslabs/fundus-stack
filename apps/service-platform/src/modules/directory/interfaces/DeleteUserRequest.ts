import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { deleteUserPathSchema } from "../schemas/deleteUserPathSchema.ts";
import type { deleteUserHeadersSchema } from "../schemas/deleteUserHeadersSchema.ts";

/**
 * What `deleteUserHandler` reads from the request.
 */
export interface DeleteUserRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof deleteUserPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteUserHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
