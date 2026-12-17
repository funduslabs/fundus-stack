import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ProductDeletion } from "../../../interfaces/ProductDeletion.ts";

/** An operator's start of the final deletion of a product's data for the transaction's tenant. */
export interface StartProductPurgeInput {
  /** The slug of the product. */
  readonly product: string;
  /** Who does it. */
  readonly actor: Actor;
  /** The record of the disabled product; `undefined` when nothing of it waits to be deleted. */
  readonly deletion: ProductDeletion | undefined;
  /** Whether the product is enabled. */
  readonly enabled: boolean;
  /** Throws unless the tenant of the transaction is in a state whose data may be deleted. */
  readonly assertDeletable: (transaction: TenantTransaction) => Promise<void>;
}
