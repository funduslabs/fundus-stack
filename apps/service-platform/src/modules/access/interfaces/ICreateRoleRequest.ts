import type { z } from "zod";
import type { createRoleHeadersSchema } from "../schemas/createRoleHeadersSchema.ts";
import type { rolesCreateDocumentSchema } from "../schemas/rolesCreateDocumentSchema.ts";

/**
 * What `createRoleHandler` reads from the request.
 */
export interface ICreateRoleRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createRoleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof rolesCreateDocumentSchema>;
}
