import type { z } from "zod";
import type { listPermissionsQuerySchema } from "../schemas/listPermissionsQuerySchema.ts";

/**
 * The validated query parameters of `listPermissions`.
 */
export type ListPermissionsQuery = z.output<typeof listPermissionsQuerySchema>;
