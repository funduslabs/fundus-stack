import type { z } from "zod";
import type { createTenantHeadersSchema } from "../schemas/createTenantHeadersSchema.ts";
import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";

/**
 * What `createTenantHandler` reads from the request.
 */
export interface CreateTenantRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof tenantsCreateDocumentSchema>;
}
