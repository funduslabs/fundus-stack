import type { ServiceAccount } from "@fundusstack/platform-sdk";

/** Props of the parts of a service account's page that show the account. */
export interface IServiceAccountProps {
  /** The service account as read. */
  readonly serviceAccount: ServiceAccount;
}
