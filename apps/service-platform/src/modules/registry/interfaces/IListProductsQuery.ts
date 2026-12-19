import type { z } from "zod";
import type { listProductsQuerySchema } from "../schemas/listProductsQuerySchema.ts";

/**
 * The validated query parameters of `listProducts`.
 */
export type IListProductsQuery = z.infer<typeof listProductsQuerySchema>;
