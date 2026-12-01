import type { z } from "zod";
import type { updateOrganizationHeadersSchema } from "../schemas/updateOrganizationHeadersSchema.ts";
import type { organizationsUpdateDocumentSchema } from "../schemas/organizationsUpdateDocumentSchema.ts";

/**
 * What `updateOrganizationHandler` reads from the request.
 */
export interface UpdateOrganizationRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateOrganizationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof organizationsUpdateDocumentSchema>;
}
