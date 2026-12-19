import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Input of `includedResourcesOf`: the ids that the linkage of a list or
 * resource names.
 */
export interface IIncludedResourcesOfArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** Ids of the users named, e.g. service account owners. */
  readonly userIds: readonly string[];
  /** Ids of the teams named. */
  readonly teamIds: readonly string[];
  /** Ids of the roles named. */
  readonly roleIds: readonly string[];
}
