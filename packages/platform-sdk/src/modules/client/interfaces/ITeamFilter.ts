/** `filter[…]` of `teams.list`. */
export interface ITeamFilter {
  /** Ids. */
  readonly id?: readonly string[];
  /** At least two characters; matches the name. */
  readonly search?: string;
  /** At least two characters; matches the name, and the name or email of a direct member. */
  readonly nameOrMember?: string;
  /** Subteams of these teams; `null` for top-level teams. */
  readonly parent?: readonly (string | null)[];
  /** Ids in an identity provider (SCIM `externalId`). */
  readonly externalId?: readonly string[];
  /** Connector ids; `null` for teams managed in the platform. */
  readonly managedBy?: readonly (string | null)[];
}
