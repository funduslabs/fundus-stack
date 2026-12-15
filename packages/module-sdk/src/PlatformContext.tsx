import { FundusError } from "@fundusstack/core";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import type { Platform } from "./interfaces/Platform.ts";

const PlatformContext = createContext<Platform | undefined>(undefined);

export interface PlatformProviderProps {
  readonly platform: Platform;
  readonly children?: ReactNode;
}

/**
 * Gives the components below it their module's platform object. The host
 * renders it around every page and plugin of a module; tests render it through
 * `TestPlatformProvider`.
 */
export function PlatformProvider({ platform, children }: PlatformProviderProps): JSX.Element {
  return <PlatformContext value={platform}>{children}</PlatformContext>;
}

/**
 * The platform object of the calling module (ADR G-0016 §4): principal,
 * tenant, module, permissions, `fetch` and notifications.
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
