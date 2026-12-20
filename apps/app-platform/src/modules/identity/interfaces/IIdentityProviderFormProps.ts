import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";

/** Props of `IdentityProviderForm`. */
export interface IIdentityProviderFormProps {
  /** The provider to change; a new one without it. */
  readonly provider: IVersionedIdentityProvider | undefined;
  /** Gets the saved provider. */
  readonly onSaved: (saved: IVersionedIdentityProvider) => void;
  /** Dismisses the form. */
  readonly onCancel: () => void;
}
