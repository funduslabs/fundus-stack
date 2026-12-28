/** A role a user or service account is given, and by whom it gets it. */
export interface IPrincipalRole {
  /** Id of the role. */
  readonly id: string;
  /** Whether it is given to the user or service account itself. */
  readonly isDirect: boolean;
  /** Ids of the teams that pass it on. */
  readonly teamIds: readonly string[];
}
