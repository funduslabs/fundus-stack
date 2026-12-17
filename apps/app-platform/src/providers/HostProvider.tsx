import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IServerEventSource } from "@fundusstack/module-sdk/host";
import { createContext, type ReactNode, useContext } from "react";
import type { HostState } from "../interfaces/hostState.ts";
import type { HostI18n } from "../services/createHostI18n.ts";
import type { IHostPreferences } from "../interfaces/IHostPreferences.ts";

/**
 * What the host's own components read: the session, the products, i18n,
 * the language and theme, the platform API, the realtime channel and
 * sign-out.
 */
export interface HostContextValue extends HostState {
  /** The host's texts in the current language. */
  readonly i18n: HostI18n;
  /** The language and theme the user chose. */
  readonly preferences: IHostPreferences;
  /** Changes the language, the theme or both, at once for the console and every module. */
  readonly setPreferences: (changes: Partial<IHostPreferences>) => void;
  /** The platform API with the session of the page, for the host's own pages. */
  readonly fetch: PlatformFetch;
  /** The realtime channel of the page, for the host's own components; it may lose events. */
  readonly events: IServerEventSource;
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
