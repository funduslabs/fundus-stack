import type { z } from "zod";
import type { createLicenseHeadersSchema } from "../schemas/createLicenseHeadersSchema.ts";
import type { licensesCreateDocumentSchema } from "../../../shared/schemas/licensesCreateDocumentSchema.ts";

/**
 * What `createLicenseHandler` reads from the request.
 */
export interface CreateLicenseRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createLicenseHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof licensesCreateDocumentSchema>;
}
