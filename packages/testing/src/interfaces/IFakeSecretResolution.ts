/** One authenticated, well-formed request the fake secret provider received. */
export interface IFakeSecretResolution {
  readonly tenantId: string;
  readonly reference: string;
}
