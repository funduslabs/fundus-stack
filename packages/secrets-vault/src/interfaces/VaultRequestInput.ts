/**
 * One request to Vault's HTTP API.
 */
export interface VaultRequestInput {
  /** The HTTP method. */
  readonly method: "GET" | "POST" | "PUT";
  /** The path below `/v1/`, already encoded. */
  readonly path: string;
  /** The JSON body. */
  readonly body?: Readonly<Record<string, unknown>>;
  /** Cancels the request. */
  readonly signal?: AbortSignal | undefined;
}
