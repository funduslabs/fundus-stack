import type { z } from "zod";
import type { listUserApplicationsQuerySchema } from "../schemas/listUserApplicationsQuerySchema.ts";

/**
 * The validated query parameters of `listUserApplications`.
 */
export type IListUserApplicationsQuery = z.infer<typeof listUserApplicationsQuerySchema>;
