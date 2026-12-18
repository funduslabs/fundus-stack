/** How to read the resource objects of one JSON:API type. */
export interface IResourceReading {
  /** The operation, for errors: `GET /organization/users`. */
  readonly operation: string;
  /** The JSON:API `type` every resource object must have: `users`. */
  readonly type: string;
}
