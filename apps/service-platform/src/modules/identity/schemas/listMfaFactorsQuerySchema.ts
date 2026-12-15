import { listUserMfaFactorsQuerySchema } from "./listUserMfaFactorsQuerySchema.ts";

/**
 * Query parameters of `listMfaFactors` (GET /auth/mfa-factors): the same
 * paging and sparse fieldsets as the list of another user's apps.
 */
export const listMfaFactorsQuerySchema = listUserMfaFactorsQuerySchema;
