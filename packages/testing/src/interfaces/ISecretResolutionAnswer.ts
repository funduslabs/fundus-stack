/** An answer of the fake secret provider. */
export interface ISecretResolutionAnswer {
  readonly status: number;
  readonly body: unknown;
}
