import type { IApiError } from "../interfaces/IApiError.ts";

/**
 * The answer a transport gives in place of a request it could not send: a
 * JSON:API error document with the status, code and detail of the error (with
 * the `source` of its first error object when that one has the error's code),
 * its other error objects after that and its `Retry-After`, so the SDK reads it like an
 * error answer of the service.
 *
 * @param error - Why the request was not sent.
 * @returns The answer.
 */
export function toErrorResponse(error: IApiError): Response {
  const [own, ...others] = error.errors;
  const first = { status: String(error.status), code: error.code, detail: error.detail };
  // An error object of the error's own code is the error itself, with the member it points at.
  const errors = own?.code === error.code ? [{ ...own, ...first }, ...others] : [first, ...error.errors];
  return new Response(JSON.stringify({ errors }), {
    status: error.status,
    headers: {
      "content-type": "application/vnd.api+json",
      ...(error.retryAfter === undefined ? {} : { "retry-after": String(error.retryAfter) }),
    },
  });
}
