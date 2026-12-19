/**
 * One challenge of a `WWW-Authenticate` header (RFC 9110 §11.6.1).
 */
export interface IAuthenticationChallenge {
  /** The scheme, lowercased. */
  readonly scheme: string;
  /** The parameters by lowercased name; the first value of a name wins. */
  readonly parameters: Map<string, string>;
}
