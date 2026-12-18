import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ScreenInput } from "../interfaces/ScreenInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The URL of a platform screen on the tenant origin (sign-in, consent)
 * with its query parameters.
 */
export function screenUrlOf(context: RequestContext, input: ScreenInput): string {
  const url = new URL(input.path, tenantIssuerOf(context, orThrowHttpError(requestTenantOf(context))));
  for (const [name, value] of Object.entries(input.parameters)) url.searchParams.set(name, value);
  return url.toString();
}
