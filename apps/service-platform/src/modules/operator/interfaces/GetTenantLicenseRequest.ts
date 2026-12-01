import type { z } from "zod";
import type { getTenantLicensePathSchema } from "../schemas/getTenantLicensePathSchema.ts";
import type { getTenantLicenseQuerySchema } from "../schemas/getTenantLicenseQuerySchema.ts";

/**
 * What `getTenantLicenseHandler` reads from the request.
 */
export interface GetTenantLicenseRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof getTenantLicensePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getTenantLicenseQuerySchema>;
}
