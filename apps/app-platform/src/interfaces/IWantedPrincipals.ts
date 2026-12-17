/** The ids of the principals whose names are wanted, by kind. */
export interface IWantedPrincipals {
  /** The ids of users. */
  readonly users: readonly string[];
  /** The ids of teams. */
  readonly teams: readonly string[];
  /** The ids of service accounts. */
  readonly serviceAccounts: readonly string[];
}
