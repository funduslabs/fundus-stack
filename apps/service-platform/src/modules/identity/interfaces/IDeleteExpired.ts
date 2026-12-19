/** Rows whose end lies before this time are deleted. */
export interface IDeleteExpired {
  readonly expiredBefore: Date;
}
