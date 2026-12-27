import type { ILeaveGuard } from "./ILeaveGuard.ts";
import type { IPageSaveBarProps } from "./IPageSaveBarProps.ts";

/** Props of `LeaveDialog`. */
export interface ILeaveDialogProps extends Pick<
  IPageSaveBarProps,
  "isSaving" | "isSaveDisabled" | "onDiscard"
> {
  /** The navigation that waits, if any. */
  readonly guard: ILeaveGuard;
}
