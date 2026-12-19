import type { z } from "zod";
import type { listApplicationsQuerySchema } from "../schemas/listApplicationsQuerySchema.ts";

/**
 * The validated query parameters of `listApplications`.
 */
export type IListApplicationsQuery = z.infer<typeof listApplicationsQuerySchema>;
