import { type JSX, type ReactNode, useState } from "react";
import { PlatformRuntimeProvider } from "../providers/PlatformRuntimeProvider.tsx";
import { PlatformProvider } from "../PlatformContext.tsx";
import {
  createTestPlatform,
  type CreateTestPlatformOptions,
  type TestPlatform,
} from "./createTestPlatform.ts";

export type TestPlatformProviderProps = CreateTestPlatformOptions & {
  /** A test platform of `createTestPlatform`; otherwise one is created from the options. */
  readonly platform?: TestPlatform;
  readonly children?: ReactNode;
};

/**
 * Renders module components without the host, in tests and stories, with the
 * platform object, the event bus, the language and the theme:
 *
 * ```tsx
 * render(<TestPlatformProvider permissions={["mcp-gateway.use"]} language="de"><ServerList /></TestPlatformProvider>);
 * ```
 */
export function TestPlatformProvider({
  platform,
  children,
  ...options
}: TestPlatformProviderProps): JSX.Element {
  const [created] = useState(() => platform ?? createTestPlatform(options));
  const test = platform ?? created;
  return (
    <PlatformRuntimeProvider runtime={test.runtime}>
      <PlatformProvider platform={test.platform}>{children}</PlatformProvider>
    </PlatformRuntimeProvider>
  );
}
