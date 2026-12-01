import type { z } from "zod";
import type { listUserApplicationsQuerySchema } from "../schemas/listUserApplicationsQuerySchema.ts";

/**
 * The validated query parameters of `listUserApplications`.
 */
export type ListUserApplicationsQuery = z.output<typeof listUserApplicationsQuerySchema>;
