import type { z } from "zod";
import type { listDemoTenantsQuerySchema } from "../schemas/listDemoTenantsQuerySchema.ts";

/**
 * The validated query of `GET /demo-tenants`.
 */
export type IListDemoTenantsInput = z.infer<typeof listDemoTenantsQuerySchema>;
