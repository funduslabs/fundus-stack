/** The JWTs the gateway got for credentials, in Valkey and so shared by its replicas. */
export interface ExchangeCache {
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
  /** Closes the connection. */
  readonly close: () => void;
}
