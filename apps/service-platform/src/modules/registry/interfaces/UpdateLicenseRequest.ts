import type { z } from "zod";
import type { updateLicensePathSchema } from "../schemas/updateLicensePathSchema.ts";
import type { updateLicenseHeadersSchema } from "../schemas/updateLicenseHeadersSchema.ts";
import type { licensesUpdateDocumentSchema } from "../../../shared/schemas/licensesUpdateDocumentSchema.ts";

/**
 * What `updateLicenseHandler` reads from the request.
 */
export interface UpdateLicenseRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateLicensePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateLicenseHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof licensesUpdateDocumentSchema>;
}
