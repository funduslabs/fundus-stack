import type { ServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IServiceAccountCredentialsProps } from "./IServiceAccountCredentialsProps.ts";

/** Props of `ClientCredentialsTable`. */
export interface IClientCredentialsTableProps extends IServiceAccountCredentialsProps {
  /** Asks before revoking a credential. */
  readonly onRevoke: (credential: ServiceAccountCredential, opener: HTMLElement) => void;
}
