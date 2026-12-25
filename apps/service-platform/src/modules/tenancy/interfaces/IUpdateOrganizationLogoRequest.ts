import type { z } from "zod";
import type { logosUpdateDocumentSchema } from "../schemas/logosUpdateDocumentSchema.ts";
import type { updateOrganizationLogoHeadersSchema } from "../schemas/updateOrganizationLogoHeadersSchema.ts";

/**
 * What `updateOrganizationLogoHandler` reads from the request.
 */
export interface IUpdateOrganizationLogoRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateOrganizationLogoHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof logosUpdateDocumentSchema>;
}
