import createClient from "openapi-fetch";
import type { PlatformFetch } from "../../../interfaces/Platform.ts";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";

/**
 * The client of the platform API with the `fetch` of a platform object,
 * which sends the session and throws a `FundusError` for an error answer.
 *
 * @param fetch The `fetch` of `usePlatform()`.
 * @returns The client, typed by the platform's OpenAPI document.
 */
export function createSecretsClient(fetch: PlatformFetch): ISecretsClient {
  return createClient({
    baseUrl: globalThis.location.origin,
    fetch: (request) => fetch(request),
    headers: { accept: "application/vnd.api+json" },
  });
}
