/** An answer of the fake secret provider. */
export interface ISecretResolutionAnswer {
  /** The HTTP status code the provider answers with. */
  readonly status: number;
  /** The JSON body the provider answers with. */
  readonly body: unknown;
}
