/**
 * What {@link assertIfMatch} needs.
 */
export interface ICheckIfMatchArgs {
  /** The `If-Match` header as sent (one tag, a list or `*`). */
  readonly ifMatch: string;
  /** The strong `ETag` of the resource as it is now (see `computeEtag`). */
  readonly currentEtag: string;
}
