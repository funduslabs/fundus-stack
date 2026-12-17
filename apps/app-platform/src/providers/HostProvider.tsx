import type { JSX } from "react";
import type { IHostProviderProps } from "../interfaces/IHostProviderProps.ts";
import { HostContext } from "./HostContext.ts";

/**
 * Hands the host's state to its layout and pages (`useHost`).
 *
 * @param props See {@link IHostProviderProps}.
 * @returns The components with the state.
 */
export function HostProvider({ value, children }: IHostProviderProps): JSX.Element {
  return <HostContext value={value}>{children}</HostContext>;
}
