import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IActiveUsersCounter } from "./IActiveUsersCounter.ts";
import type { ITenantProductsUpdateDocument } from "./ITenantProductsUpdateDocument.ts";

/**
 * An operator's change of one product of a tenant.
 */
export interface IUpdateTenantProductArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The request document of `PATCH /tenants/{tenantId}/products/{id}`. */
  readonly document: ITenantProductsUpdateDocument;
  /** The slug in the path. */
  readonly product: string;
  /** The `If-Match` header. */
  readonly ifMatch: string | undefined;
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: IActiveUsersCounter;
  /**
   * Fails when the tenant of the transaction must not be changed any more,
   * and holds it until the transaction ends.
   */
  readonly assertChangeable: (transaction: ITenantTransaction) => Promise<IResult<void, IRequestError>>;
  /** Fails unless the tenant of the transaction is in a state whose data may be deleted. */
  readonly assertDeletable: (transaction: ITenantTransaction) => Promise<IResult<void, IRequestError>>;
}
