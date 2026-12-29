import type { IServiceAccount } from "@fundusstack/platform-sdk";

/** Props of the actions of a service account in the drawer once it is read. */
export interface ILoadedServiceAccountActionsProps {
  /** The account as read. */
  readonly serviceAccount: IServiceAccount;
  /** Called once the account is deleted. */
  readonly onDeleted: () => void;
}
