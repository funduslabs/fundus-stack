import type { z } from "zod";
import type { listTenantLicensesQuerySchema } from "../schemas/listTenantLicensesQuerySchema.ts";

/**
 * The validated query parameters of `listTenantLicenses`.
 */
export type ListTenantLicensesQuery = z.output<typeof listTenantLicensesQuerySchema>;
