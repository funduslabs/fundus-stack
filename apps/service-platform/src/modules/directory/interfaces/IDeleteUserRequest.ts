import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { deleteUserPathSchema } from "../schemas/deleteUserPathSchema.ts";
import type { deleteUserHeadersSchema } from "../schemas/deleteUserHeadersSchema.ts";

/**
 * What `deleteUserHandler` reads from the request.
 */
export interface IDeleteUserRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof deleteUserPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteUserHeadersSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
