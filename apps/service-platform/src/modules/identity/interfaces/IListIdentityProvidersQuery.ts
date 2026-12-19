import type { z } from "zod";
import type { listIdentityProvidersQuerySchema } from "../schemas/listIdentityProvidersQuerySchema.ts";

/**
 * The validated query parameters of `listIdentityProviders`.
 */
export type IListIdentityProvidersQuery = z.infer<typeof listIdentityProvidersQuerySchema>;
