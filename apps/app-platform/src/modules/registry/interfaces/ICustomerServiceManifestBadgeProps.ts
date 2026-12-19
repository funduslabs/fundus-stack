/** Props of `CustomerServiceManifestBadge`. */
export interface ICustomerServiceManifestBadgeProps {
  /** `pending`, `valid`, `invalid` or `unreachable`. */
  readonly state: "pending" | "valid" | "invalid" | "unreachable" | undefined;
}
