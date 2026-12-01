/**
 * New values of a role's attributes.
 */
export interface UpdateRoleRowInput {
  /** Id of the role. */
  readonly roleId: string;
  /** New name, when it changes. */
  readonly name?: string;
  /** New description, when it changes. */
  readonly description?: string;
}
