import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessTarget } from "./IAccessTarget.ts";

/** Props of `AssigneesSection`. */
export interface IAssigneesSectionProps {
  /** Whether the target is a role or a permission. */
  readonly kind: IAccessKind;
  /** The role or permission. */
  readonly target: IAccessTarget;
  /** Whether it can be given at all; `member` and `owner`'s fixed set are shown read-only. */
  readonly isAssignable: boolean;
}
