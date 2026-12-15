import { FundusError } from "@fundusstack/core";

/**
 * The error page of the authorization endpoint (`400`, `text/html`): for
 * requests that must not be redirected (unknown or blocked application,
 * unregistered `redirect_uri`, parameters that do not match the API).
 */
export function authorizePageError(description: string): FundusError {
  return new FundusError("invalid_request", description, { status: 400 });
}
