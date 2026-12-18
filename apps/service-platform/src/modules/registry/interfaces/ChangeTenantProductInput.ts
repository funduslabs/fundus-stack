import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { ActiveUsersCounter } from "./ActiveUsersCounter.ts";
import type { TenantProductsUpdateDocument } from "./TenantProductsUpdateDocument.ts";

/**
 * An operator's change of one product of a tenant.
 */
export interface ChangeTenantProductInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The request document of `PATCH /tenants/{tenantId}/products/{id}`. */
  readonly document: TenantProductsUpdateDocument;
  /** The slug in the path. */
  readonly product: string;
  /** The `If-Match` header. */
  readonly ifMatch: string | undefined;
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: ActiveUsersCounter;
  /**
   * Fails when the tenant of the transaction must not be changed any more,
   * and holds it until the transaction ends.
   */
  readonly assertChangeable: (transaction: TenantTransaction) => Promise<IResult<void, IRequestError>>;
  /** Fails unless the tenant of the transaction is in a state whose data may be deleted. */
  readonly assertDeletable: (transaction: TenantTransaction) => Promise<IResult<void, IRequestError>>;
}
