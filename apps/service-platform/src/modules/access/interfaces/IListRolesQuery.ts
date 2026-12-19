import type { z } from "zod";
import type { listRolesQuerySchema } from "../schemas/listRolesQuerySchema.ts";

/**
 * The validated query parameters of `listRoles`.
 */
export type IListRolesQuery = z.infer<typeof listRolesQuerySchema>;
