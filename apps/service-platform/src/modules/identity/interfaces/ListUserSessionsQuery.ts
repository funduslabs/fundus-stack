import type { z } from "zod";
import type { listUserSessionsQuerySchema } from "../schemas/listUserSessionsQuerySchema.ts";

/**
 * The validated query parameters of `listUserSessions`.
 */
export type ListUserSessionsQuery = z.output<typeof listUserSessionsQuerySchema>;
