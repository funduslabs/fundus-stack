/**
 * A custom role a step creates through the API.
 */
export interface RoleFixtureInput {
  /** Who creates it. */
  readonly principal: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** Name of the role, remembered as `{<name>.id}`. */
  readonly name: string;
  /** Permission ids it contains. */
  readonly permissions: readonly string[];
}
