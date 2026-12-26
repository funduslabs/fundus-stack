import { FundusError } from "@fundusstack/platform-sdk/core";
import { useContext } from "react";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import { HostContext } from "../providers/HostContext.ts";

/**
 * The host's state in its layout and pages; not part of the module contract.
 *
 * @returns The state of `HostProvider`.
 */
export function useHost(): IHostContextValue {
  const host = useContext(HostContext);
  if (host === undefined) throw new FundusError("internal", "useHost() needs the HostProvider.");
  return host;
}
