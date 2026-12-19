import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { z } from "zod";
import type { createUserHeadersSchema } from "../schemas/createUserHeadersSchema.ts";
import type { usersCreateDocumentSchema } from "../schemas/usersCreateDocumentSchema.ts";

/**
 * What `createUserHandler` reads from the request.
 */
export interface ICreateUserRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createUserHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof usersCreateDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
}
