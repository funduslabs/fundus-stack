/** `filter[…]` of `users.list`. */
export interface IUserFilter {
  /** Ids. */
  readonly id?: readonly string[];
  /** Statuses. */
  readonly status?: readonly ("active" | "deactivated")[];
  /** Email addresses, exact. */
  readonly email?: readonly string[];
  /** At least two characters; matches name and email. */
  readonly search?: string;
  /** Ids in an identity provider (SCIM `externalId`). */
  readonly externalId?: readonly string[];
  /** Connector ids; `null` for users managed in the platform. */
  readonly managedBy?: readonly (string | null)[];
  /** Users a role is assigned to directly. */
  readonly role?: readonly string[];
}
