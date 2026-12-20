/** Props of `IdentityProviderTestButton`. */
export interface IIdentityProviderTestButtonProps {
  /** Whether the provider is being tested. */
  readonly isTesting: boolean;
  /** Tests the provider. */
  readonly onTest: () => void;
}
