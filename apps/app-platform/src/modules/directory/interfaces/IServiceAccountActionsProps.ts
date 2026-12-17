import type { IServiceAccountStatus } from "./IServiceAccountStatus.ts";
import type { IServiceAccountActions } from "./IServiceAccountActions.ts";

/** Props of `ServiceAccountActions`. */
export interface IServiceAccountActionsProps {
  /** The account's status as shown. */
  readonly status: IServiceAccountStatus;
  /** The changes and the question. */
  readonly actions: IServiceAccountActions;
}
