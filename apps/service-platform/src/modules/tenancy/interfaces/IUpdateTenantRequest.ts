import type { z } from "zod";
import type { updateTenantPathSchema } from "../schemas/updateTenantPathSchema.ts";
import type { updateTenantHeadersSchema } from "../schemas/updateTenantHeadersSchema.ts";
import type { tenantsUpdateDocumentSchema } from "../schemas/tenantsUpdateDocumentSchema.ts";

/**
 * What `updateTenantHandler` reads from the request.
 */
export interface IUpdateTenantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateTenantPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof tenantsUpdateDocumentSchema>;
}
