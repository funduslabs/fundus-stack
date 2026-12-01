/**
 * Service accounts of the transaction's tenant, by id.
 */
export interface ServiceAccountIdsInput {
  /** Ids of the service accounts. */
  readonly serviceAccountIds: readonly string[];
}
