import type { IUseClientCredentialIssueArgs } from "./IUseClientCredentialIssueArgs.ts";

/** Props of `CreateCredentialDialog`. */
export interface ICreateCredentialDialogProps extends IUseClientCredentialIssueArgs {
  /** Where focus goes when the dialog closes. */
  readonly onCloseAutoFocus?: ((event: Event) => void) | undefined;
}
