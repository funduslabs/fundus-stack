import type { z } from "zod";
import type { listUserSessionsQuerySchema } from "../schemas/listUserSessionsQuerySchema.ts";

/**
 * The validated query parameters of `listUserSessions`.
 */
export type IListUserSessionsQuery = z.infer<typeof listUserSessionsQuerySchema>;
