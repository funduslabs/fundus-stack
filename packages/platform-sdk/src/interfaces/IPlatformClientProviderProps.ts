import type { ReactNode } from "react";
import type { IPlatformClientScope } from "./IPlatformClientScope.ts";

/** Props of `PlatformClientProvider`. */
export interface IPlatformClientProviderProps extends IPlatformClientScope {
  /** The components that use the hooks. */
  readonly children?: ReactNode;
}
