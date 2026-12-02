import { FundusError } from "@funduslabs/core";
import { createContext, type ReactNode, useContext } from "react";
import type { HostState } from "../bootstrap/interfaces.ts";
import type { HostI18n } from "../i18n/createHostI18n.ts";

/** What the host's own components read: the session, the products, i18n and sign-out. */
export interface HostContextValue extends HostState {
  readonly i18n: HostI18n;
  /** Ends the session and leaves the console. */
  readonly signOut: () => void;
}

const HostContext = createContext<HostContextValue | undefined>(undefined);

export function HostProvider({ value, children }: { value: HostContextValue; children?: ReactNode }) {
  return <HostContext value={value}>{children}</HostContext>;
}

/** The host's state in its layout and pages; not part of the module contract. */
export function useHost(): HostContextValue {
  const host = useContext(HostContext);
  if (host === undefined) throw new FundusError("internal", "useHost() needs the HostProvider.");
  return host;
}
