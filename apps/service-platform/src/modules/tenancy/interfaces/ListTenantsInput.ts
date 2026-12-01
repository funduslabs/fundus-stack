import type { listTenantsQueryParametersSchema } from "../../../generated/schemas/listTenantsQueryParametersSchema.ts";
import type { z } from "zod";

/**
 * The validated query of `GET /tenants`.
 */
export type ListTenantsInput = z.output<typeof listTenantsQueryParametersSchema>;
