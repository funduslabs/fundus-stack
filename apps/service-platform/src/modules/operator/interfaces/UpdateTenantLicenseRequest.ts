import type { z } from "zod";
import type { updateTenantLicensePathSchema } from "../schemas/updateTenantLicensePathSchema.ts";
import type { updateTenantLicenseHeadersSchema } from "../schemas/updateTenantLicenseHeadersSchema.ts";
import type { licensesUpdateDocumentSchema } from "../../../shared/schemas/licensesUpdateDocumentSchema.ts";

/**
 * What `updateTenantLicenseHandler` reads from the request.
 */
export interface UpdateTenantLicenseRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof updateTenantLicensePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateTenantLicenseHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof licensesUpdateDocumentSchema>;
}
