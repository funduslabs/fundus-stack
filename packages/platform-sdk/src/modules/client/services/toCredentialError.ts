import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { readRetryAfter } from "../../api/services/readRetryAfter.ts";
import type { IErrorCode } from "../../core/interfaces/IErrorCode.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";

/** `FundusError` codes of the OAuth errors of the grants of a service. */
const CODE_BY_OAUTH_ERROR: Readonly<Record<string, IErrorCode>> = {
  invalid_client: "unauthenticated",
  invalid_target: "forbidden",
  unauthorized_client: "forbidden",
  rate_limited: "rate_limited",
} as const;

/**
 * Maps an error answer of the token endpoint to an `ApiError`: an OAuth
 * error (RFC 6749 §5.2) by its `error` (`invalid_client`: wrong service
 * secret or key, `invalid_target`: the service is not enabled for the tenant),
 * anything else like any platform error. `Retry-After` goes to
 * `retryAfter`, the OAuth error to `errors`.
 *
 * @param response - The error answer of the token endpoint, for its status and `Retry-After`.
 * @param body - The parsed body of the answer, of unknown shape.
 * @returns The `ApiError` whose code follows the OAuth error, or the platform error for any other body.
 */
export function toCredentialError(response: Response, body: unknown): IApiError {
  if (typeof body !== "object" || body === null || !("error" in body) || typeof body.error !== "string") {
    return toPlatformError(response, body);
  }
  const description =
    "error_description" in body && typeof body.error_description === "string"
      ? body.error_description
      : undefined;
  return {
    code: CODE_BY_OAUTH_ERROR[body.error] ?? "bad_request",
    detail: `The platform refused the service credential: ${body.error}${description === undefined ? "" : ` (${description})`}.`,
    status: response.status,
    errors: [{ code: body.error, ...(description === undefined ? {} : { detail: description }) }],
    ...readRetryAfter(response),
  };
}
