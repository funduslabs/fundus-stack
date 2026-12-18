import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { RedirectInput } from "../interfaces/RedirectInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The authorization response (RFC 6749 §4.1.2): the application's
 * `redirect_uri` with the code or the error, `state` unchanged and the
 * issuer as `iss` (RFC 9207).
 */
export function authorizationRedirectOf(context: RequestContext, input: RedirectInput): string {
  const url = new URL(input.redirectUri);
  for (const [name, value] of Object.entries(input.parameters)) url.searchParams.set(name, value);
  if (input.state !== undefined && input.state !== null) url.searchParams.set("state", input.state);
  url.searchParams.set("iss", tenantIssuerOf(context, orThrowHttpError(requestTenantOf(context))));
  return url.toString();
}
