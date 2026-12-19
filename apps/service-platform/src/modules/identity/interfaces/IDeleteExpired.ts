/** Rows whose end lies before this time are deleted. */
export interface IDeleteExpired {
  /** The cut-off: a row whose expiry lies before it is deleted. */
  readonly expiredBefore: Date;
}
