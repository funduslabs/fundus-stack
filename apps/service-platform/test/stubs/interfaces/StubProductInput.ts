/**
 * What `startStubProduct` needs.
 */
export interface StubProductInput {
  /** Port of the service, where the JWT's issuer metadata and JWKS are fetched. */
  readonly servicePort: number;
  /** The build of the sample remote, served below `/notes/module/1.4.0/`. */
  readonly moduleDirectory: string;
  /** Its server certificate of the internal authority and the key. */
  readonly tls: { readonly certificateFile: string; readonly privateKeyFile: string };
}
