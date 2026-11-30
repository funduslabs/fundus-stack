/**
 * A team a scenario creates through the API.
 */
export interface TeamFixtureInput {
  /** Alias of the principal that creates it. */
  readonly principal: string;
  /** Name of the team; its id is remembered as `{<name>.id}`. */
  readonly name: string;
  /** Alias of the organization. */
  readonly tenant: string;
  /** Name of the parent team, created before. */
  readonly parent?: string;
}
