import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IJsonApiRequest } from "../interfaces/IJsonApiRequest.ts";

/** The media type of the platform API. */
const JSON_API = "application/vnd.api+json";

/**
 * Sends a request of the platform API with the host's `fetch`, which
 * carries the session and throws a `FundusError` for an error answer.
 *
 * @param fetch The platform API of the page.
 * @param request The method, path, document and whether it is idempotent.
 * @returns The answer's document, or `undefined` for `204`.
 */
export async function sendJsonApi<TDocument>(
  fetch: PlatformFetch,
  request: IJsonApiRequest,
): Promise<TDocument | undefined> {
  const headers = new Headers({ accept: JSON_API });
  if (request.body !== undefined) headers.set("content-type", JSON_API);
  if (request.isIdempotent === true) headers.set("idempotency-key", crypto.randomUUID());
  const response = await fetch(`/api/platform/v1${request.path}`, {
    method: request.method,
    headers,
    ...(request.body === undefined ? {} : { body: JSON.stringify(request.body) }),
  });
  if (response.status === 204) return undefined;
  const document: TDocument = await response.json();
  return document;
}
