import { useMemo, useSyncExternalStore } from "react";
import type { IHostConsoleProps } from "../interfaces/IHostConsoleProps.ts";
import type { IHostContextValue } from "../interfaces/IHostContextValue.ts";
import { createHostI18n } from "../services/createHostI18n.ts";
import { problemsSnapshotOf } from "../services/problemsSnapshotOf.ts";
import { useSignOut } from "./useSignOut.ts";

/**
 * What the host's own components read, for `HostConsole`: it renders again
 * when the user's permissions, language or theme or the modules change.
 *
 * @param props The booted host and what follows sign-out.
 * @returns The value of the host's context.
 */
export function useHostContextValue({ host, onSignedOut }: IHostConsoleProps): IHostContextValue {
  const { fetch, events } = host;
  const session = useSyncExternalStore(host.access.subscribe, host.access.session);
  const modules = useSyncExternalStore(host.modules.subscribe, host.modules.states);
  const readProblems = useMemo(() => problemsSnapshotOf(host.modules.registry), [host.modules.registry]);
  const problems = useSyncExternalStore(host.modules.registry.subscribe, readProblems);
  const preferences = useSyncExternalStore(host.preferences.subscribe, host.preferences.get);
  const i18n = useMemo(() => createHostI18n(preferences.language), [preferences.language]);
  const signOut = useSignOut({ fetch, i18n, queryClient: host.queryClient, onSignedOut });
  return {
    session,
    modules,
    problems,
    i18n,
    preferences,
    setPreferences: host.preferences.set,
    fetch,
    events,
    localModules: host.localModules,
    reload: host.reload,
    signOut,
    checkModule: host.modules.check,
  };
}
