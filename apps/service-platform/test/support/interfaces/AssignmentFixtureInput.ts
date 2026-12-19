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
  /** `users`, `teams` or `service-accounts`. */
  readonly holderType: "users" | "teams" | "service-accounts";
  /** Id of the user, team or service account. */
  readonly holderId: string;
  /** Teams only: also the members of every subteam. */
  readonly shouldIncludeSubteams?: boolean;
}
