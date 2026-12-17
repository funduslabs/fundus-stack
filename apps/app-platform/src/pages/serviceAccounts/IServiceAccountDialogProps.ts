import type { IServiceAccountActions } from "./IServiceAccountActions.ts";
import type { IServiceAccountProps } from "./IServiceAccountProps.ts";

/** Props of `ServiceAccountConfirmDialog`. */
export interface IServiceAccountDialogProps extends IServiceAccountProps {
  /** The changes and the question. */
  readonly actions: IServiceAccountActions;
}
