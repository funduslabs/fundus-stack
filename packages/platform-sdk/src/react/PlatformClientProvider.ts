import { createElement, type ReactElement, useMemo } from "react";
import type { PlatformClientProviderProps } from "./interfaces/PlatformClientProviderProps.ts";
import { platformClientContext } from "./platformClientContext.ts";

/**
 * Gives the hooks of `@funduslabs/platform-sdk/react` their client and
 * tenant. Place it inside the `QueryClientProvider` of TanStack Query.
 */
export function PlatformClientProvider({
  client,
  tenantId,
  children,
}: PlatformClientProviderProps): ReactElement {
  const scope = useMemo(() => ({ client, tenantId }), [client, tenantId]);
  return createElement(platformClientContext.Provider, { value: scope }, children);
}
