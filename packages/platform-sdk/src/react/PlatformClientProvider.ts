import { createElement, type ReactElement, useMemo } from "react";
import type { PlatformClientProviderProps } from "./interfaces/PlatformClientProviderProps.ts";
import { platformClientContext } from "./platformClientContext.ts";

/**
 * Gives the hooks of `@fundusstack/platform-sdk/react` their client, tenant
 * and principal. Place it inside the `QueryClientProvider` of TanStack
 * Query; when the session changes, pass the new principal.
 */
export function PlatformClientProvider({
  client,
  tenantId,
  principalId,
  children,
}: PlatformClientProviderProps): ReactElement {
  const scope = useMemo(() => ({ client, tenantId, principalId }), [client, tenantId, principalId]);
  return createElement(platformClientContext.Provider, { value: scope }, children);
}
