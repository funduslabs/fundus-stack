import type { z } from "zod";
import type { listLocalModulesQuerySchema } from "../schemas/listLocalModulesQuerySchema.ts";

/**
 * The validated query parameters of `listLocalModules`.
 */
export type ListLocalModulesQuery = z.output<typeof listLocalModulesQuerySchema>;
