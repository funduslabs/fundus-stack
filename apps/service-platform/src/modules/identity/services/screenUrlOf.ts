import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { ScreenInput } from "../interfaces/ScreenInput.ts";

/**
 * The URL of a platform screen on the tenant origin (sign-in, consent)
 * with its query parameters.
 */
export function screenUrlOf(context: RequestContext, input: ScreenInput): string {
  const url = new URL(input.path, tenantIssuerOf(context, requestTenantOf(context)));
  for (const [name, value] of Object.entries(input.parameters)) url.searchParams.set(name, value);
  return url.toString();
}
