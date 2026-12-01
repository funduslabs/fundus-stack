import type { z } from "zod";
import type { listApplicationsQuerySchema } from "../schemas/listApplicationsQuerySchema.ts";

/**
 * The validated query parameters of `listApplications`.
 */
export type ListApplicationsQuery = z.output<typeof listApplicationsQuerySchema>;
