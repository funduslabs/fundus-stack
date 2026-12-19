import { isOperatorHost } from "../../../services/isOperatorHost.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether operators sign in and work on the host of the request: only the
 * operator address, which belongs to no tenant.
 */
export function servesOperators(context: IRequestContext): boolean {
  return context.tenant === undefined && isOperatorHost(usePlatformConfig(), context.url.host);
}
