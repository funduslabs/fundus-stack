/**
 * The status and parsed JSON body of a response from Vault.
 */
export interface VaultResponse {
  /** The HTTP status. */
  readonly status: number;
  /** The JSON body; `undefined` when there is none. */
  readonly body: unknown;
}
