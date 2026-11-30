/**
 * A role or permission a step gives through the API.
 */
export interface AssignmentFixtureInput {
  /** Who gives it. */
  readonly principal: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `roles` or `permissions`. */
  readonly kind: "roles" | "permissions";
  /** Id of the role or permission. */
  readonly id: string;
  /** `users` or `teams`. */
  readonly holderType: "users" | "teams";
  /** Id of the user or team. */
  readonly holderId: string;
  /** Teams only: also the members of every subteam. */
  readonly includeSubteams?: boolean;
}
