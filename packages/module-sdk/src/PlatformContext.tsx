import { FundusError } from "@funduslabs/core";
import { createContext, type JSX, type ReactNode, useContext } from "react";
import type { Platform, PlatformEventHandler } from "./interfaces/Platform.ts";

const PlatformContext = createContext<Platform | undefined>(undefined);

export interface PlatformProviderProps {
  readonly platform: Platform;
  readonly children?: ReactNode;
}

/**
 * Gives the components below it their product's platform object. The host
 * renders it in each product's `/<slug>` route; tests render it through
 * `TestPlatformProvider`.
 */
export function PlatformProvider({ platform, children }: PlatformProviderProps): JSX.Element {
  return <PlatformContext value={platform}>{children}</PlatformContext>;
}

/**
 * The platform object of the calling module (ADR G-0016 §4): principal,
 * tenant, product, permissions, `fetch`, `useEvents`, notifications and i18n.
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

/** `usePlatform().useEvents(type, handler)`. */
export function useEvents(type: string, handler: PlatformEventHandler): void {
  usePlatform().useEvents(type, handler);
}
