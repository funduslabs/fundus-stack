import type { IIdentityOperations } from "../../../interfaces/IIdentityOperations.ts";
import { endTenantAccess } from "./endTenantAccess.ts";

/**
 * The step of identity that tenancy runs, for the routes to pass on.
 */
export const IDENTITY_OPERATIONS: IIdentityOperations = { endTenantAccess } as const;
