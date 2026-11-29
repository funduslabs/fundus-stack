/**
 * What {@link acceptsMediaType} needs.
 */
export interface MediaTypeCheckInput {
  /** The `Accept` header of the request, if any. */
  readonly accept: string | null;
  /** The media type the response will have. */
  readonly mediaType: string;
}
