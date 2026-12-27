/**
 * What `GET /api/<slug>/v<N>/version` reports about the running build.
 */
export interface IBuildInfo {
  /** Name of the deployable. */
  readonly name: string;
  /** Version of the deployable (its package version). */
  readonly version: string;
  /** Major versions of the API it serves, e.g. `["v1"]`. */
  readonly apiVersions: readonly string[];
}
