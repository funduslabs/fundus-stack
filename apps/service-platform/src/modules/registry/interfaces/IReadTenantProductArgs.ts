import type { IActiveUsersCounter } from "./IActiveUsersCounter.ts";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";

/**
 * The product of a tenant to read.
 */
export interface IReadTenantProductArgs extends ITenantProduct {
  /** Counts the active users of an enabled product. */
  readonly countActiveUsers: IActiveUsersCounter;
}
