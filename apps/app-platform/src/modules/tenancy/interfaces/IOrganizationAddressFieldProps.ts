/** Props of `OrganizationAddressField`. */
export interface IOrganizationAddressFieldProps {
  /** The host the members sign in at, which only the operator changes. */
  readonly host: string;
  /** The domain the organization shares with others, if any. */
  readonly baseDomain: string | undefined;
}
