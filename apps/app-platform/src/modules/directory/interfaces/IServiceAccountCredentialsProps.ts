import type { IServiceAccountProps } from "./IServiceAccountProps.ts";

/** Props of `ServiceAccountCredentials` and `ClientCredentialsTable`. */
export interface IServiceAccountCredentialsProps extends IServiceAccountProps {
  /** Holds `platform.manage_service_accounts`: creates and revokes credentials. */
  readonly canManage: boolean;
}
