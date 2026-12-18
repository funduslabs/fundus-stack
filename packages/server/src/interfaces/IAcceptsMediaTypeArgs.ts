/**
 * What {@link acceptsMediaType} needs.
 */
export interface IAcceptsMediaTypeArgs {
  /** The `Accept` header of the request, if any. */
  readonly accept: string | null;
  /** The media type the response will have. */
  readonly mediaType: string;
}
