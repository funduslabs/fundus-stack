/**
 * Where a dynamic secret is issued, e.g. mount `database`, path
 * `creds/readonly`.
 */
export interface DynamicSecretPath {
  /** A mount configured with `kind: dynamic`. */
  readonly mount: string;
  /** The path below the mount, segments joined by `/`. */
  readonly path: string;
}
