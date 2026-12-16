/**
 * A file of a module of the tenant the platform serves at
 * `/_modules/<slug>/<path>`.
 */
export interface ModuleAssetInput {
  /** The slug of the module. */
  readonly module: string;
  /** The path below the module, normalized, e.g. `static/js/main.js`. */
  readonly path: string;
  /** `GET` or `HEAD`. */
  readonly method: "GET" | "HEAD";
}
