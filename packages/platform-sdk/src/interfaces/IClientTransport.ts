import type { IModuleFetchTransport } from "@fundusstack/api-client";
import type { IPlatformTransport } from "./IPlatformTransport.ts";

/**
 * How a client reaches the platform, chosen when the client is created
 * (ADR G-0012 §11.3): a bearer credential on the server
 * (`serviceCredentials.forTenant`, `serviceCredentials.exchange`) or `usePlatform().fetch` in the browser
 * (`moduleFetch`).
 */
export type IClientTransport = IPlatformTransport | IModuleFetchTransport;
