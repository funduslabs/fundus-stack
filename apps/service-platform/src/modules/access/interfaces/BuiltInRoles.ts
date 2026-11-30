/**
 * The ids of the built-in roles of a new organization.
 */
export interface BuiltInRoles {
  /** `owner`: every permission, fixed. */
  readonly owner: string;
  /** `admin`: every platform permission but `manage_licenses`. */
  readonly admin: string;
  /** `member`: held by every active user. */
  readonly member: string;
}
