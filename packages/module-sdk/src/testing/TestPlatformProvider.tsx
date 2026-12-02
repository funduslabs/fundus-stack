import { type ReactNode, useState } from "react";
import type { Platform } from "../interfaces/Platform.ts";
import { PlatformProvider } from "../PlatformContext.tsx";
import { createTestPlatform, type CreateTestPlatformOptions } from "./createTestPlatform.ts";

export type TestPlatformProviderProps = CreateTestPlatformOptions & {
  /** A platform of `createTestPlatform`; otherwise one is created from the options. */
  readonly platform?: Platform;
  readonly children?: ReactNode;
};

/**
 * Renders module components without the host, in tests and stories:
 *
 * ```tsx
 * render(<TestPlatformProvider permissions={["mcp_gateway.use"]} translations={{ en }}><ServerList /></TestPlatformProvider>);
 * ```
 */
export function TestPlatformProvider({ platform, children, ...options }: TestPlatformProviderProps) {
  const [created] = useState(() =>
    platform === undefined ? createTestPlatform(options).platform : undefined,
  );
  return <PlatformProvider platform={platform ?? created!}>{children}</PlatformProvider>;
}
