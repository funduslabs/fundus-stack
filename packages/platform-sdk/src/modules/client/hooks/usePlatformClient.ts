import { FundusError } from "../../core/errors/FundusError.ts";
import { useContext } from "react";
import type { IPlatformClientScope } from "../interfaces/IPlatformClientScope.ts";
import { PlatformClientContext } from "../providers/PlatformClientContext.ts";

/**
 * The client and tenant of the nearest `PlatformClientProvider`.
 *
 * @returns The client, tenant and principal.
 */
export function usePlatformClient(): IPlatformClientScope {
  const scope = useContext(PlatformClientContext);
  if (scope === undefined) {
    throw new FundusError("internal", "The platform hooks need a PlatformClientProvider above them.");
  }
  return scope;
}
