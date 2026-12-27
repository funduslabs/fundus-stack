import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The error page of the authorization endpoint (`400` `invalid_request`,
 * `text/html`): for requests that must not be redirected (unknown or
 * blocked application, unregistered `redirect_uri`, parameters that do not
 * match the API).
 *
 * @param description - What is wrong with the request.
 * @returns The error.
 */
export function authorizePageError(description: string): IRequestError {
  return { code: "invalid_request", detail: description };
}
