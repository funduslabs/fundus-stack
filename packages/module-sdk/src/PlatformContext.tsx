import { FundusError } from "@fundusstack/platform-sdk/core";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import type { Platform } from "./interfaces/Platform.ts";

const PlatformContext = createContext<Platform | undefined>(undefined);

/** The props of `PlatformProvider`. */
export interface PlatformProviderProps {
  /** The platform object every component below the provider gets. */
  readonly platform: Platform;
  /** The components that may call `usePlatform()`. */
  readonly children?: ReactNode;
}

/**
 * Gives the components below it their module's platform object. The host
 * renders it around every page and plugin of a module; tests render it through
 * `TestPlatformProvider`.
 *
 * @param props - The platform object and the components below the provider.
 * @returns The children, with the platform object in their context.
 */
export function PlatformProvider({ platform, children }: PlatformProviderProps): JSX.Element {
  return <PlatformContext value={platform}>{children}</PlatformContext>;
}

/**
 * The platform object of the calling module: principal,
 * tenant, module, permissions, `fetch` and notifications.
 *
 * @returns The platform object of the nearest `PlatformProvider`; throws `internal` without one.
 */
export function usePlatform(): Platform {
  const platform = useContext(PlatformContext);
  if (platform === undefined) {
    throw new FundusError(
      "internal",
      "usePlatform() needs the platform: render the component in the host or in a TestPlatformProvider.",
    );
  }
  return platform;
}
