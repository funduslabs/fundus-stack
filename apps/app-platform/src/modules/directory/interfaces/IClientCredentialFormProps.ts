import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IClientCredentialIssue } from "./IClientCredentialIssue.ts";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** Props of `ClientCredentialForm` and `ClientCredentialFields`. */
export interface IClientCredentialFormProps {
  /** The account. */
  readonly serviceAccount: IServiceAccount;
  /** The kind of credential. */
  readonly kind: ICredentialKind;
  /** The form. */
  readonly issue: IClientCredentialIssue;
}
