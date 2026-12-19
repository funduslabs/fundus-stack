import type { z } from "zod";
import type { listModulesQuerySchema } from "../schemas/listModulesQuerySchema.ts";

/**
 * The validated query parameters of `listModules`.
 */
export type IListModulesQuery = z.infer<typeof listModulesQuerySchema>;
