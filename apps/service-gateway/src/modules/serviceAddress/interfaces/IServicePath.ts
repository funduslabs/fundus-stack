/** One path of the OpenAPI document of a service. */
export interface IServicePath {
  /** The segments of the path template; `undefined` where it has a parameter. */
  readonly segments: readonly (string | undefined)[];
  /** Its operations by method (lower case), and whether each is served at the public address of the service. */
  readonly operations: ReadonlyMap<string, boolean>;
}
