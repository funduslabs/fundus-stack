/**
 * A user a scenario deletes through the API.
 */
export interface UserDeletionFixtureInput {
  /** Alias of the principal that deletes it. */
  readonly principal: string;
  /** Alias of the user; its id is remembered as `{<user>.id}`. */
  readonly user: string;
  /** Alias of the organization. */
  readonly tenant: string;
}
