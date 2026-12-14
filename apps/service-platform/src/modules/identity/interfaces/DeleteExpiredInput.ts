/** Rows whose end lies before this time are deleted. */
export interface DeleteExpiredInput {
  readonly expiredBefore: Date;
}
