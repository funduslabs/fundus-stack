import type { IIdentityProvider, IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";

/** The menu of the rows of the identity providers, with the provider being edited. */
export interface IIdentityProviderRowActions extends IRowActions<IIdentityProvider> {
  /** The provider being edited, until its dialog closes. */
  readonly editing: IVersionedIdentityProvider | undefined;
  /** Closes the dialog that edits a provider. */
  readonly stopEditing: () => void;
}
