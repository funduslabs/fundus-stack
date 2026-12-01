import type { z } from "zod";
import type { createRoleHeadersSchema } from "../schemas/createRoleHeadersSchema.ts";
import type { rolesCreateDocumentSchema } from "../schemas/rolesCreateDocumentSchema.ts";

/**
 * What `createRoleHandler` reads from the request.
 */
export interface CreateRoleRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createRoleHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof rolesCreateDocumentSchema>;
}
