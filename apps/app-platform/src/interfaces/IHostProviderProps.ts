import type { ReactNode } from "react";
import type { IHostContextValue } from "./IHostContextValue.ts";

/** Props of `HostProvider`. */
export interface IHostProviderProps {
  /** The host's state. */
  readonly value: IHostContextValue;
  /** The components that read it. */
  readonly children?: ReactNode;
}
