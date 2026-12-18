import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IClientCredentialsTableProps } from "./IClientCredentialsTableProps.ts";

/** Props of `RevokeClientCredentialButton`. */
export interface IRevokeClientCredentialButtonProps extends Pick<IClientCredentialsTableProps, "onRevoke"> {
  /** The credential to revoke. */
  readonly credential: IServiceAccountCredential;
}
