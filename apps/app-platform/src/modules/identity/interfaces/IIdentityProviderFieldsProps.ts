import type { IIdentityProviderDraft } from "./IIdentityProviderDraft.ts";
import type { IIdentityProviderFieldErrors } from "./IIdentityProviderFieldErrors.ts";

/** Props of `IdentityProviderFields`, `IdentityProviderClientFields` and `IdentityProviderScopeFields`. */
export interface IIdentityProviderFieldsProps {
  /** What the form holds. */
  readonly draft: IIdentityProviderDraft;
  /** The errors by field. */
  readonly errors: IIdentityProviderFieldErrors;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: IIdentityProviderFieldErrors;
  /** Whether the provider is new: its secret is required, else it replaces the current one. */
  readonly isNew: boolean;
  /** Takes a change of the draft. */
  readonly onChange: (draft: IIdentityProviderDraft) => void;
}
