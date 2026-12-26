import type { IObjectReference } from "./IObjectReference.ts";
import type { ISubjectReference } from "./ISubjectReference.ts";

/**
 * One question to SpiceDB: does `subject` have `permission` on `resource`?
 */
export interface IPermissionCheck {
  /** The resource, e.g. `tenant:ten_123`. */
  readonly resource: IObjectReference;
  /** The permission or relation, e.g. `manage_users`. */
  readonly permission: string;
  /** Who asks, e.g. `user:usr_456`. */
  readonly subject: ISubjectReference;
}
