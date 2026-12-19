/**
 * Input of `issueAccessToken`.
 */
export interface IIssueAccessTokenArgs {
  /** The principal the token identifies. */
  readonly principalId: string;
  /** The application (OAuth client) acting for it, `act.sub` of the product JWT. */
  readonly applicationId?: string;
}
