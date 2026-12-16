import type { ApiError } from "../interfaces/ApiError.ts";

/**
 * The answer a transport gives in place of a request it could not send: a
 * JSON:API error document with the status, code and detail of the error, its
 * error objects after that and its `Retry-After`, so the SDK reads it like an
 * error answer of the service.
 *
 * @param error - Why the request was not sent.
 * @returns The answer.
 */
export function toErrorResponse(error: ApiError): Response {
  const first = { status: String(error.status), code: error.code, detail: error.detail };
  return new Response(JSON.stringify({ errors: [first, ...error.errors] }), {
    status: error.status,
    headers: {
      "content-type": "application/vnd.api+json",
      ...(error.retryAfter === undefined ? {} : { "retry-after": String(error.retryAfter) }),
    },
  });
}
