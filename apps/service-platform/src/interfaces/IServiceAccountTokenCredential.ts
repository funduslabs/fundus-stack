/**
 * The credential of a request authenticated with the opaque access token
 * (`fcat_…`) a service account got with `client_credentials`.
 */
export interface IServiceAccountTokenCredential {
  /** Kind of credential. */
  readonly type: "serviceAccountToken";
  /** Id of the access token. */
  readonly tokenId: string;
  /** The one receiver it is bound to: `platform` or the slug of a product. */
  readonly audience: string;
}
