/**
 * A file of a product's module the platform serves at
 * `/_modules/<slug>/<version>/<path>`.
 */
export interface ModuleAssetInput {
  /** The product slug. */
  readonly product: string;
  /** The version in the request path; must be the accepted one. */
  readonly version: string;
  /** The path below the version, normalized, e.g. `static/js/main.js`. */
  readonly path: string;
  /** `GET` or `HEAD`. */
  readonly method: "GET" | "HEAD";
}
