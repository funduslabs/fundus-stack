import createClient from "openapi-fetch";
import type { paths } from "../../../generated/v1.ts";
import type { ICreateTransportFetchArgs } from "../interfaces/ICreateTransportFetchArgs.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { createTransportFetch } from "./createTransportFetch.ts";

/**
 * The typed `openapi-fetch` client whose requests go through a transport.
 *
 * @param input - The platform's URL, the transport and, optionally, the tenant every credential must belong to.
 * @returns The client.
 */
export function createPlatformApi(input: ICreateTransportFetchArgs): IPlatformApi {
  return createClient<paths>({ baseUrl: input.platformUrl, fetch: createTransportFetch(input) });
}
