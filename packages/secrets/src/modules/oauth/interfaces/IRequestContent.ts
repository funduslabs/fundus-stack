/**
 * The body of a request to a target and its media type.
 */
export interface IRequestContent {
  /** The `Content-Type` of the body. */
  readonly type: string;
  /** The encoded body. */
  readonly body: string;
}
