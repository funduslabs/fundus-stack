import type { z } from "zod";
import type { createTenantLicensePathSchema } from "../schemas/createTenantLicensePathSchema.ts";
import type { createTenantLicenseHeadersSchema } from "../schemas/createTenantLicenseHeadersSchema.ts";
import type { licensesCreateDocumentSchema } from "../../../shared/schemas/licensesCreateDocumentSchema.ts";

/**
 * What `createTenantLicenseHandler` reads from the request.
 */
export interface CreateTenantLicenseRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof createTenantLicensePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createTenantLicenseHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof licensesCreateDocumentSchema>;
}
