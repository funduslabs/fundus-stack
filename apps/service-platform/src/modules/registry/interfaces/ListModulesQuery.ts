import type { z } from "zod";
import type { listModulesQuerySchema } from "../schemas/listModulesQuerySchema.ts";

/**
 * The validated query parameters of `listModules`.
 */
export type ListModulesQuery = z.output<typeof listModulesQuerySchema>;
