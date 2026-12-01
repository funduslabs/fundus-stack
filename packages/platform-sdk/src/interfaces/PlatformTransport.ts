import type { CredentialTransport } from "./CredentialTransport.ts";
import type { ModuleFetchTransport } from "./ModuleFetchTransport.ts";

/**
 * How a client reaches the platform, chosen when the client is created
 * (ADR G-0012 §11.3): a bearer credential on the server (`forwardedJwt`,
 * `productCredentials.forTenant`) or `usePlatform().fetch` in the browser
 * (`moduleFetch`).
 */
export type PlatformTransport = CredentialTransport | ModuleFetchTransport;
