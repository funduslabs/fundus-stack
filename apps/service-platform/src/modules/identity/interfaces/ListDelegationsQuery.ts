import type { z } from "zod";
import type { listDelegationsQuerySchema } from "../schemas/listDelegationsQuerySchema.ts";

/**
 * The validated query parameters of `listDelegations`.
 */
export type ListDelegationsQuery = z.output<typeof listDelegationsQuerySchema>;
