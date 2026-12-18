import type { IServiceAccount } from "@fundusstack/platform-sdk";

/** Props of `ServiceAccountAccess`. */
export interface IServiceAccountAccessProps {
  /** The service account. */
  readonly serviceAccount: IServiceAccount;
  /** Whether the user may give and take (`platform.manage_access`); the API decides. */
  readonly canManage: boolean;
}
