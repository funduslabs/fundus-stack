import type { z } from "zod";
import type { listTenantLicensesPathSchema } from "../schemas/listTenantLicensesPathSchema.ts";
import type { listTenantLicensesQuerySchema } from "../../registry/index.ts";

/**
 * What `listTenantLicensesHandler` reads from the request.
 */
export interface ListTenantLicensesRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof listTenantLicensesPathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof listTenantLicensesQuerySchema>;
}
