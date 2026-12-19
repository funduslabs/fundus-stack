import type { z } from "zod";
import type { listSubjectResourcesQuerySchema } from "../schemas/listSubjectResourcesQuerySchema.ts";

/**
 * The validated query parameters of `listSubjectResources`.
 */
export type IListSubjectResourcesQuery = z.infer<typeof listSubjectResourcesQuerySchema>;
