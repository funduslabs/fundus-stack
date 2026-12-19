import type { z } from "zod";
import type { listUsersQuerySchema } from "../schemas/listUsersQuerySchema.ts";

/**
 * The validated query of `GET /organization/users`.
 */
export type IListUsersInput = z.infer<typeof listUsersQuerySchema>;
