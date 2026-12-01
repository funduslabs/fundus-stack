import type { z } from "zod";
import type { getLicensePathSchema } from "../schemas/getLicensePathSchema.ts";
import type { getLicenseQuerySchema } from "../schemas/getLicenseQuerySchema.ts";

/**
 * What `getLicenseHandler` reads from the request.
 */
export interface GetLicenseRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getLicensePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getLicenseQuerySchema>;
}
