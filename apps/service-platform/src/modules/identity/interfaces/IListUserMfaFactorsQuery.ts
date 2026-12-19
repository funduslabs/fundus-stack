import type { z } from "zod";
import type { listUserMfaFactorsQuerySchema } from "../schemas/listUserMfaFactorsQuerySchema.ts";

/**
 * The validated query parameters of `listUserMfaFactors`.
 */
export type IListUserMfaFactorsQuery = z.infer<typeof listUserMfaFactorsQuerySchema>;
