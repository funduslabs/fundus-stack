/** One authenticated, well-formed request the fake secret provider received. */
export interface FakeSecretResolution {
  readonly tenantId: string;
  readonly reference: string;
}
