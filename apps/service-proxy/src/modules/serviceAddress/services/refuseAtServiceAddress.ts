import type { IRequestError } from "@fundusstack/server-sdk/http";
import { fallbackPathOf } from "../../../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../../../accessLog/recordAccessTarget.ts";
import { enforceRateLimits } from "../../../rateLimits/enforceRateLimits.ts";
import type { IRefuseAtServiceAddressArgs } from "../interfaces/IRefuseAtServiceAddressArgs.ts";

/**
 * The `404` for everything the address of a service does not serve, the same
 * as for an unknown path, recorded for the access log. It counts against the
 * limit per client address of the service, in the counter of the refused
 * requests (`rateLimitsOf`), and is `429` beyond it.
 *
 * @param input - The request, the service of the address and whether the path is below its API.
 * @returns The error `not_found` or `rate_limited`, with the headers of the limit.
 */
export async function refuseAtServiceAddress(input: IRefuseAtServiceAddressArgs): Promise<IRequestError> {
  const { event, fields, service, isOfService } = input;
  const { pathname } = event.url;
  recordAccessTarget(event, { fallback: fallbackPathOf(pathname, isOfService ? service : undefined) });
  const caller = { clientAddress: fields.clientAddress, isRefused: true };
  const limited = await enforceRateLimits({ service, caller });
  if (!limited.isOk) return limited.error;
  return {
    code: "not_found",
    detail: `No operation has the path ${pathname}.`,
    headers: limited.value,
  };
}
