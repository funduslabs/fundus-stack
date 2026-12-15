import type { JSX, ReactNode } from "react";
import type { IPlatformRuntime } from "../interfaces/IPlatformRuntime.ts";
import { PlatformRuntimeContext } from "./PlatformRuntimeContext.ts";

/** The props of `PlatformRuntimeProvider`. */
export interface IPlatformRuntimeProviderProps {
  /** The runtime of `createPlatformRuntime`. */
  readonly runtime: IPlatformRuntime;
  /** The host's layout with every module. */
  readonly children?: ReactNode;
}

/**
 * Gives `usePublish`, `useEvent`, `useLanguage` and `useTheme` the event bus
 * and the preferences of the page. The host renders it once above every
 * module; tests render it through `TestPlatformProvider`.
 * @param props The runtime and the children.
 * @returns The children with the runtime.
 */
export function PlatformRuntimeProvider({ runtime, children }: IPlatformRuntimeProviderProps): JSX.Element {
  return <PlatformRuntimeContext value={runtime}>{children}</PlatformRuntimeContext>;
}
