import { FundusError } from "@fundusstack/core";
import { useContext } from "react";
import type { PlatformClientScope } from "./interfaces/PlatformClientScope.ts";
import { platformClientContext } from "./platformClientContext.ts";

/** The client and tenant of the nearest `PlatformClientProvider`. */
export function usePlatformClient(): PlatformClientScope {
  const scope = useContext(platformClientContext);
  if (scope === undefined) {
    throw new FundusError("internal", "The platform hooks need a PlatformClientProvider above them.");
  }
  return scope;
}
