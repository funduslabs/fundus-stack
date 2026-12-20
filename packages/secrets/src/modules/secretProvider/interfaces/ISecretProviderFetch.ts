import type { ISecretProviderFetchInit } from "./ISecretProviderFetchInit.ts";

/**
 * The `fetch` the client of the secret provider sends its request with.
 * Global `fetch` fits, and so does `createMtlsFetch(identity).fetch` of
 * `@fundusstack/mtls`, which presents the service's client certificate.
 */
export interface ISecretProviderFetch {
  (input: string, init: ISecretProviderFetchInit): Promise<Response>;
}
