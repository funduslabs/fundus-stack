import type { ISecretSourceFetchInit } from "./ISecretSourceFetchInit.ts";

/**
 * The `fetch` the client of a secret source sends its requests with. Global
 * `fetch` fits, and so does `createMtlsFetch(identity).fetch` of
 * `@fundusstack/server-sdk/mtls`.
 */
export interface ISecretSourceFetch {
  (input: string, init: ISecretSourceFetchInit): Promise<Response>;
}
