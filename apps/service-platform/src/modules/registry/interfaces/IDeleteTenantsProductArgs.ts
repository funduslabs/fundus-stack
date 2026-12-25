import type { IPlatformDatabase } from "../../../interfaces/IPlatformDatabase.ts";
import type { IRefreshProductsArgs } from "./IRefreshProductsArgs.ts";

/**
 * What `deleteTenantsProduct` works on.
 */
export interface IDeleteTenantsProductArgs {
  /** The connection of the refresh, which holds its lock (`withJobLock`). */
  readonly database: IPlatformDatabase;
  /** The slug of the removed product. */
  readonly product: string;
  /** The writes of the other modules. */
  readonly operations: IRefreshProductsArgs;
}
