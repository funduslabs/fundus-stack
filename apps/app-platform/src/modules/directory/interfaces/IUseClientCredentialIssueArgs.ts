import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** What `useClientCredentialIssue` creates. */
export interface IUseClientCredentialIssueArgs {
  /** The account. */
  readonly serviceAccount: IServiceAccount;
  /** The kind of credential. */
  readonly kind: ICredentialKind;
  /** Closes the dialog. */
  readonly onClose: () => void;
}
