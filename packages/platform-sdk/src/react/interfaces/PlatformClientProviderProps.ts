import type { ReactNode } from "react";
import type { PlatformClientScope } from "./PlatformClientScope.ts";

/** Props of `PlatformClientProvider`. */
export interface PlatformClientProviderProps extends PlatformClientScope {
  /** The components that use the hooks. */
  readonly children?: ReactNode;
}
