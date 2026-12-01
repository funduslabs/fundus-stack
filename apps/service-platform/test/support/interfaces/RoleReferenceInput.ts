/**
 * A role named in a step: a built-in one (`owner`, `admin`, `member`) or
 * one the scenario created (`{<name>.id}`).
 */
export interface RoleReferenceInput {
  /** The principal who reads the organization's built-in roles. */
  readonly principal: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `owner`, `admin`, `member` or the name of a created role. */
  readonly role: string;
}
