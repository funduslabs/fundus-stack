/**
 * A user who joins an organization of the scenario.
 */
export interface OrganizationMemberInput {
  /** The alias of the organization in the feature. */
  readonly tenant: string;
  /** The alias of the user. */
  readonly user: string;
  /** Built-in roles the user gets, e.g. `owner`; none for a plain member. */
  readonly roles: readonly string[];
}
