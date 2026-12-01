import type { ObjectReference } from "./ObjectReference.ts";
import type { SubjectReference } from "./SubjectReference.ts";

/**
 * One question to SpiceDB: does `subject` have `permission` on `resource`?
 */
export interface PermissionCheck {
  /** The resource, e.g. `tenant:ten_123`. */
  readonly resource: ObjectReference;
  /** The permission or relation, e.g. `manage_users`. */
  readonly permission: string;
  /** Who asks, e.g. `user:usr_456`. */
  readonly subject: SubjectReference;
}
