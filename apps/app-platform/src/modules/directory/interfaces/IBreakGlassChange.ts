/** Whether a user is to be a break-glass account, sent against the version the admin saw. */
export interface IBreakGlassChange {
  /** The new value of `isBreakGlass`. */
  readonly isBreakGlass: boolean;
  /** The `ETag` of the user the admin saw when deciding. */
  readonly etag: string | undefined;
}
