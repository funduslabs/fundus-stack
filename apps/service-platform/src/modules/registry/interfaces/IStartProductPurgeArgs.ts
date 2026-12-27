import type { IActor } from "@fundusstack/platform-sdk/core";
import type { IUpdateTenantProductArgs } from "./IUpdateTenantProductArgs.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";

/** An operator's start of the final deletion of a product's data for the transaction's tenant. */
export interface IStartProductPurgeArgs {
  /** The slug of the product. */
  readonly product: string;
  /** Who does it. */
  readonly actor: IActor;
  /** The record of the disabled product; `undefined` when nothing of it waits to be deleted. */
  readonly deletion: IProductDeletion | undefined;
  /** Whether the product is enabled. */
  readonly isEnabled: boolean;
  /** Fails unless the tenant of the transaction is in a state whose data may be deleted. */
  readonly assertDeletable: IUpdateTenantProductArgs["assertDeletable"];
}
