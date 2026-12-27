import type { z } from "zod";
import type { listProxyRoutesQuerySchema } from "../schemas/listProxyRoutesQuerySchema.ts";

/**
 * The validated query parameters of `listProxyRoutes`.
 */
export type IListProxyRoutesQuery = z.infer<typeof listProxyRoutesQuerySchema>;
