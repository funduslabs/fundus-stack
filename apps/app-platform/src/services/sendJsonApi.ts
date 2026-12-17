import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IJsonApiAnswer } from "../interfaces/IJsonApiAnswer.ts";
import type { IJsonApiRequest } from "../interfaces/IJsonApiRequest.ts";

/**
 * Sends a request of the organisation API with the host's `fetch`, which
 * carries the session and throws a `FundusError` for an error answer.
 *
 * @param fetch The platform API with the session of the page.
 * @param request The request.
 * @returns The answer's document and `ETag`.
 */
export async function sendJsonApi<TDocument>(
  fetch: PlatformFetch,
  request: IJsonApiRequest,
): Promise<IJsonApiAnswer<TDocument>> {
  const headers = new Headers({ accept: JSON_API });
  if (request.body !== undefined) headers.set("content-type", JSON_API);
  if (request.ifMatch !== undefined) headers.set("if-match", request.ifMatch);
  if (request.idempotencyKey !== undefined) headers.set("idempotency-key", request.idempotencyKey);
  const response = await fetch(`/api/platform/v1/organization${request.path}`, {
    method: request.method,
    headers,
    ...(request.body === undefined ? {} : { body: JSON.stringify(request.body) }),
  });
  const etag = response.headers.get("etag") ?? undefined;
  if (response.status === 204) return { document: undefined, etag };
  const document: TDocument = await response.json();
  return { document, etag };
}
