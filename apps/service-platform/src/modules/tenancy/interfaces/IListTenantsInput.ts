import type { listTenantsQuerySchema } from "../schemas/listTenantsQuerySchema.ts";
import type { z } from "zod";

/**
 * The validated query of `GET /tenants`.
 */
export type IListTenantsInput = z.infer<typeof listTenantsQuerySchema>;
