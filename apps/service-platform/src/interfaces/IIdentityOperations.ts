import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IEndTenantAccessArgs } from "./IEndTenantAccessArgs.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The step of identity that tenancy runs when a demo is handed over. identity
 * implements it (`IDENTITY_OPERATIONS`); the routes pass it to tenancy, which
 * imports no other module (07 Code style § 7.8 (4)).
 */
export interface IIdentityOperations {
  /** Ends every session, authorisation, token, delegation and credential of the transaction's tenant. */
  readonly endTenantAccess: (
    transaction: ITenantTransaction,
    input: IEndTenantAccessArgs,
  ) => Promise<IResult<void, IRequestError>>;
}
