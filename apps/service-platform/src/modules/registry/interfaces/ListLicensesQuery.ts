import type { z } from "zod";
import type { listLicensesQuerySchema } from "../schemas/listLicensesQuerySchema.ts";

/**
 * The validated query parameters of `listLicenses`.
 */
export type ListLicensesQuery = z.output<typeof listLicensesQuerySchema>;
