import type { IServicePathSegment } from "./IServicePathSegment.ts";

/** One path of the OpenAPI document of a service. */
export interface IServicePath {
  /** The segments of the path template. */
  readonly segments: readonly IServicePathSegment[];
  /** Its operations by method (lower case), and whether each is served at the public address of the service. */
  readonly operations: ReadonlyMap<string, boolean>;
}
