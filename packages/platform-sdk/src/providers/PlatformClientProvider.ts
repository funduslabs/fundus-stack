import { createElement, type ReactElement, useMemo } from "react";
import type { IPlatformClientProviderProps } from "../interfaces/IPlatformClientProviderProps.ts";
import { PlatformClientContext } from "./PlatformClientContext.ts";

/**
 * Gives the hooks of `@fundusstack/platform-sdk/react` their client, tenant
 * and principal. Place it inside the `QueryClientProvider` of TanStack
 * Query; when the session changes, pass the new principal.
 *
 * @param props See {@link IPlatformClientProviderProps}.
 * @returns The provider around `children`.
 */
export function PlatformClientProvider({
  client,
  tenantId,
  principalId,
  children,
}: IPlatformClientProviderProps): ReactElement {
  const scope = useMemo(() => ({ client, tenantId, principalId }), [client, tenantId, principalId]);
  return createElement(PlatformClientContext.Provider, { value: scope }, children);
}
