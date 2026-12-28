import type { IServiceAccount, IServiceAccountChanges } from "@fundusstack/platform-sdk";

/** A change of a service account. */
export interface IServiceAccountUpdateArgs {
  /** The account as last read; the change is sent against this version. */
  readonly serviceAccount: IServiceAccount;
  /** What changes. */
  readonly changes: IServiceAccountChanges;
}
