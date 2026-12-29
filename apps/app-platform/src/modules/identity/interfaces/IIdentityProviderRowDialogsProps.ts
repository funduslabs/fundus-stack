import type { IIdentityProviderRowActions } from "./IIdentityProviderRowActions.ts";

/** Props of `IdentityProviderRowDialogs`. */
export interface IIdentityProviderRowDialogsProps {
  /** The menu whose dialogs are shown. */
  readonly actions: IIdentityProviderRowActions;
}
