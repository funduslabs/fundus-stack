import type { z } from "zod";
import type { listServiceAccountsQuerySchema } from "../schemas/listServiceAccountsQuerySchema.ts";

/**
 * The validated query of `GET /organization/service-accounts`.
 */
export type ListServiceAccountsInput = z.output<typeof listServiceAccountsQuerySchema>;
