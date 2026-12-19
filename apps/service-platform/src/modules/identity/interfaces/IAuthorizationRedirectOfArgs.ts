/**
 * A redirect back to the application.
 */
export interface IAuthorizationRedirectOfArgs {
  /** The `redirect_uri` of the request. */
  readonly redirectUri: string;
  /** The `state` of the request. */
  readonly state?: string | null | undefined;
  /** `code`, or `error` and `error_description`. */
  readonly parameters: Readonly<Record<string, string>>;
}
