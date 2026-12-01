import { FundusError, type FundusErrorCode } from "@fundusstack/core";
import { readRetryAfter } from "../http/readRetryAfter.ts";
import { toPlatformError } from "../http/toPlatformError.ts";

/** `FundusError` codes of the OAuth errors of a client credentials grant. */
const CODE_BY_OAUTH_ERROR: Readonly<Record<string, FundusErrorCode>> = {
  invalid_client: "unauthenticated",
  invalid_target: "forbidden",
  unauthorized_client: "forbidden",
  rate_limited: "rate_limited",
};

/**
 * Maps an error answer of the token endpoint to `FundusError`: an OAuth
 * error (RFC 6749 §5.2) by its `error` (`invalid_client`: wrong product
 * secret, `invalid_target`: no license of the product for the tenant),
 * anything else like any platform error. `Retry-After` goes to
 * `details.retryAfter`.
 */
export function toCredentialError(response: Response, body: unknown): FundusError {
  if (typeof body !== "object" || body === null || !("error" in body) || typeof body.error !== "string") {
    return toPlatformError(response, body);
  }
  const description =
    "error_description" in body && typeof body.error_description === "string"
      ? body.error_description
      : undefined;
  return new FundusError(
    CODE_BY_OAUTH_ERROR[body.error] ?? "bad_request",
    `The platform refused the product credential: ${body.error}${description === undefined ? "" : ` (${description})`}.`,
    {
      status: response.status,
      details: {
        error: body.error,
        ...(description === undefined ? {} : { description }),
        ...readRetryAfter(response),
      },
    },
  );
}
