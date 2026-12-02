/**
 * The status and parsed JSON body of a response from Entra ID or Key Vault.
 */
export interface HttpResponse {
  /** The HTTP status. */
  readonly status: number;
  /** The JSON body; `undefined` when there is none or it is not JSON. */
  readonly body: unknown;
}
