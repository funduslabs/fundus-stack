import type { IAccessKind } from "./IAccessKind.ts";
import type { IAssignToInput } from "./IAssignToInput.ts";

/** A role or permission to give to principals. */
export interface IAssignToArgs extends IAssignToInput {
  /** Whether a role or a permission is given. */
  readonly kind: IAccessKind;
  /** The id of the role or permission. */
  readonly targetId: string;
}
