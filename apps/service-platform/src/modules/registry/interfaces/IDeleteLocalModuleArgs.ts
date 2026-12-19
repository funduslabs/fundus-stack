/**
 * What `DELETE /auth/local-modules/{id}` asks for.
 */
export interface IDeleteLocalModuleArgs {
  /** Id of the local module in the path. */
  readonly localModuleId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
