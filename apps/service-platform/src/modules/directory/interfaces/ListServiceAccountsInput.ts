import type { z } from "zod";
import type { listServiceAccountsQueryParametersSchema } from "../../../generated/schemas/listServiceAccountsQueryParametersSchema.ts";

/**
 * The validated query of `GET /organization/service-accounts`.
 */
export type ListServiceAccountsInput = z.output<typeof listServiceAccountsQueryParametersSchema>;
