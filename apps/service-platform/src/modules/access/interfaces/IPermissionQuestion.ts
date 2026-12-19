/**
 * A permission asked about resources of one type, by its schema name or its id.
 */
export interface IPermissionQuestion {
  /** The resource type, `tenant` or `<namespace>/<name>`. */
  readonly type: string;
  /** The permission, as the schema names it or by its id (`<slug>.<name>`). */
  readonly permission: string;
}
