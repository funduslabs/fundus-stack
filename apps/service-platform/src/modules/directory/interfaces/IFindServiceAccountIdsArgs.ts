/**
 * Service accounts of the transaction's tenant, by id.
 */
export interface IFindServiceAccountIdsArgs {
  /** Ids of the service accounts. */
  readonly serviceAccountIds: readonly string[];
}
