import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import { lookupAddressTrust } from "./lookupAddressTrust.ts";

/**
 * Refuses the admission of a call to a server outside the installation
 * whose origin is blocked in the tenant (`lookupAddressTrust`), with the
 * error the way out of the proxy answers for such an origin.
 *
 * @param context - The context with the span.
 * @param input - The tenant and the URL of the server.
 * @returns Nothing, or `outbound_address_blocked`.
 */
export async function refuseBlockedAddress(
  context: IDatabaseContext,
  input: { readonly tenantId: string; readonly url: string },
): Promise<IResult<void, IRequestError>> {
  const { origin } = new URL(input.url);
  const trust = await lookupAddressTrust(context, { tenantId: input.tenantId, origin });
  if (!trust.isBlocked) return ok(undefined);
  return err({ code: "outbound_address_blocked", detail: `Calls to ${origin} are blocked.` });
}
