/**
 * Names one authenticator app of a user or operator.
 */
export interface SubjectFactorInput {
  /** The user (`usr_…`) or operator (`opr_…`) the app must belong to. */
  readonly subjectId: string;
  /** Id of the authenticator app, `mfa_…`. */
  readonly factorId: string;
}
