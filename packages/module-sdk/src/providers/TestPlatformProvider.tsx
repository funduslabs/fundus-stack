import { Fragment, type JSX, useState, useSyncExternalStore } from "react";
import type { ITestPlatformProviderProps } from "../interfaces/ITestPlatformProviderProps.ts";
import { PlatformProvider } from "../PlatformContext.tsx";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { PlatformRuntimeProvider } from "./PlatformRuntimeProvider.tsx";
import { PluginRegistryProvider } from "./PluginRegistryProvider.tsx";

/**
 * Renders module components without the host, in tests and stories, with
 * the platform object, the event bus, the language, the theme and the
 * plugins of the registered modules for `usePlugin`. When the permissions
 * change, it renders its children anew, as the host does on a change of
 * access:
 *
 * ```tsx
 * render(<TestPlatformProvider permissions={["mcp-gateway.use"]} language="de"><ServerList /></TestPlatformProvider>);
 * ```
 * @param props A test platform or the arguments to create one, and the children.
 * @returns The children with the test platform.
 */
export function TestPlatformProvider({
  platform,
  children,
  ...args
}: ITestPlatformProviderProps): JSX.Element {
  const [created] = useState(() => platform ?? createTestPlatform(args));
  const test = platform ?? created;
  const permissions = useSyncExternalStore(test.subscribe, () => test.permissions);
  return (
    <PlatformRuntimeProvider runtime={test.runtime}>
      <PluginRegistryProvider registry={test.registry}>
        <PlatformProvider platform={test.platform}>
          <Fragment key={permissions.join(" ")}>{children}</Fragment>
        </PlatformProvider>
      </PluginRegistryProvider>
    </PlatformRuntimeProvider>
  );
}
