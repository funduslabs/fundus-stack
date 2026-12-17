import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { z } from "zod";
import type { createUserHeadersSchema } from "../schemas/createUserHeadersSchema.ts";
import type { usersCreateDocumentSchema } from "../schemas/usersCreateDocumentSchema.ts";

/**
 * What `createUserHandler` reads from the request.
 */
export interface CreateUserRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createUserHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof usersCreateDocumentSchema>;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
}
