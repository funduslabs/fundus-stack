import type { PlatformFetch } from "@fundusstack/module-sdk";
import createClient from "openapi-fetch";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";

/**
 * The client of the platform API for the secret pages, with the host's
 * `fetch`, which sends the session and throws a `FundusError` for an error answer.
 *
 * @param fetch The platform API with the session of the page.
 * @returns The client, typed by the platform's OpenAPI document.
 */
export function createSecretsClient(fetch: PlatformFetch): ISecretsClient {
  return createClient({
    baseUrl: globalThis.location.origin,
    fetch: (request) => fetch(request),
    headers: { accept: "application/vnd.api+json" },
  });
}
