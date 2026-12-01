/**
 * A service account to delete.
 */
export interface DeleteServiceAccountInput {
  /** Id of the service account of the path. */
  readonly serviceAccountId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
