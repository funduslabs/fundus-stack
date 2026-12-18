import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IServiceAccountCredentialsProps } from "./IServiceAccountCredentialsProps.ts";

/** Props of `ClientCredentialsTable`. */
export interface IClientCredentialsTableProps extends IServiceAccountCredentialsProps {
  /** Asks before revoking a credential. */
  readonly onRevoke: (credential: IServiceAccountCredential, opener: HTMLElement) => void;
}
