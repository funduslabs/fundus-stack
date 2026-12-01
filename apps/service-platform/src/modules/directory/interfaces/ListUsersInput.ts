import type { z } from "zod";
import type { listUsersQueryParametersSchema } from "../../../generated/schemas/listUsersQueryParametersSchema.ts";

/**
 * The validated query of `GET /organization/users`.
 */
export type ListUsersInput = z.output<typeof listUsersQueryParametersSchema>;
