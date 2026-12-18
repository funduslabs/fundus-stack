/** The JWTs the gateway got for credentials, in Valkey and so shared by its replicas. */
export interface IExchangeCache {
  /** The JWT cached for a credential, unless it ended or the credential was revoked. */
  readonly read: (input: {
    readonly credentialHash: string;
    readonly field: string;
  }) => Promise<string | undefined>;
  /** Keeps a JWT for `lifetimeMs`. */
  readonly write: (input: {
    readonly credentialHash: string;
    readonly field: string;
    readonly token: string;
    readonly lifetimeMs: number;
  }) => Promise<void>;
  /**
   * Whether the authorisation server revoked the credential of this hash. A
   * Valkey that does not answer counts as revoked: an event stream is then
   * closed, and the client authenticates again.
   */
  readonly isRevoked: (credentialHash: string) => Promise<boolean>;
  /** Closes the connection. */
  readonly close: () => void;
}
