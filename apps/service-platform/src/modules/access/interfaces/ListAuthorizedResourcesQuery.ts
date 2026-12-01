import type { z } from "zod";
import type { listAuthorizedResourcesQuerySchema } from "../schemas/listAuthorizedResourcesQuerySchema.ts";

/**
 * The validated query parameters of `listAuthorizedResources`.
 */
export type ListAuthorizedResourcesQuery = z.output<typeof listAuthorizedResourcesQuerySchema>;
