import type { PlatformFetch } from "@fundusstack/module-sdk";

/** The media type of the platform's resource API (JSON:API). */
const JSON_API = "application/vnd.api+json";

/** A request to `/api/platform/v1/organization…`. */
export interface JsonApiRequest {
  readonly method: "GET" | "POST" | "PATCH" | "DELETE";
  /** The path below `/api/platform/v1/organization`, e.g. `/teams/tea_1`. */
  readonly path: string;
  /** The JSON:API document to send. */
  readonly body?: unknown;
  /** The `ETag` the resource had when it was read; required for `PATCH` and `DELETE` of a resource. */
  readonly ifMatch?: string;
  /** The `Idempotency-Key` of a `POST` that creates a resource. */
  readonly idempotencyKey?: string;
}

/** The platform's answer: its document (none for `204`) and the resource's `ETag`. */
export interface JsonApiAnswer<TDocument> {
  readonly document: TDocument | undefined;
  readonly etag: string | undefined;
}

/**
 * Sends a request of the organisation API with the host's `fetch`, which
 * carries the session and throws a `FundusError` for an error answer.
 */
export async function sendJsonApi<TDocument>(
  fetch: PlatformFetch,
  request: JsonApiRequest,
): Promise<JsonApiAnswer<TDocument>> {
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

/** A path segment from an id; ids never need it, but nothing else reaches the path. */
export function segment(id: string): string {
  return encodeURIComponent(id);
}
