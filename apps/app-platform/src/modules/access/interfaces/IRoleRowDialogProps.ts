import type { IAccessTarget } from "./IAccessTarget.ts";
import type { IRoleDialogState } from "./IRoleDialogState.ts";

/** Props of the dialogs that an action of a row of the roles opens. */
export interface IRoleRowDialogProps extends IRoleDialogState {
  /** The role of the row. */
  readonly role: IAccessTarget;
}
