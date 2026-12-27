import type { IModuleFetchTransport } from "../../api/interfaces/IModuleFetchTransport.ts";
import type { IPlatformTransport } from "./IPlatformTransport.ts";

/**
 * How a client reaches the platform, chosen when the client is created: a
 * bearer credential on the server (`serviceCredentials.forTenant`, `serviceCredentials.exchange`) or `usePlatform().fetch` in the browser
 * (`moduleFetch`).
 */
export type IClientTransport = IPlatformTransport | IModuleFetchTransport;
