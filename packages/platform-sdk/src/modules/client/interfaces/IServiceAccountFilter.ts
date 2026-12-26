/** `filter[…]` of `serviceAccounts.list`. */
export interface IServiceAccountFilter {
  /** Statuses. */
  readonly status?: readonly ("active" | "suspended")[];
  /** The owning users' ids. */
  readonly owner?: readonly string[];
  /** At least two characters; matches the name. */
  readonly search?: string;
}
