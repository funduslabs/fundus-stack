import type { IAssignee } from "@fundusstack/platform-sdk";
import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessTarget } from "./IAccessTarget.ts";

/** Props of `AssignToDialog` and `AssignToForm`. */
export interface IAssignToDialogProps {
  /** Whether a role or a permission is given. */
  readonly kind: IAccessKind;
  /** The role or permission. */
  readonly target: IAccessTarget;
  /** Who holds it directly already; they cannot be chosen again. */
  readonly assigned: readonly IAssignee[];
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
}
