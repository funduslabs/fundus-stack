/** One entry of an authenticated, well-formed `POST /secret-resolutions` the fake secret source received. */
export interface IFakeSecretResolution {
  /** The tenant of the platform's token. */
  readonly tenantId: string;
  /** The path asked for, such as `/payments/db`. */
  readonly path: string;
  /** The name asked for, such as `DB_PASSWORD`. */
  readonly name: string;
}
