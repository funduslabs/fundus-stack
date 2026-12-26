import { toast } from "@fundusstack/module-sdk/components";
import { ACCESS_EVENTS } from "../constants/ACCESS_EVENTS.ts";
import { RESTART_EVENTS } from "../constants/RESTART_EVENTS.ts";
import type { IBootedHost } from "../interfaces/IBootedHost.ts";
import { createHostI18n } from "./createHostI18n.ts";
import { watchAccess } from "./watchAccess.ts";

/**
 * Checks the user's access while the page is open: another user, tenant or
 * an ended session start the console again, other permissions update the
 * console, and a changed list of modules offers to start again.
 *
 * @param host The booted host.
 * @param restart Starts the console again: `startHost` loads the page again.
 * @returns The function that stops watching.
 */
export function watchHostAccess(host: IBootedHost, restart: () => void): () => void {
  const { events } = host;
  // The texts in the language of the moment: the user may have changed it on their profile.
  const t = (key: string): string => createHostI18n(host.preferences.get().language).t(key);
  // Old browsers have no EventSource; the access check still runs.
  const isStreaming = typeof EventSource === "function";
  if (isStreaming) {
    for (const type of RESTART_EVENTS) events.subscribe(type, restart);
  }
  return watchAccess({
    fetch: host.fetch,
    session: host.access.session(),
    modules: host.moduleList,
    onRestart: restart,
    onPermissions: host.access.setPermissions,
    onModules: () =>
      toast(t("modules.changed"), {
        variant: "info",
        duration: Number.POSITIVE_INFINITY,
        action: { label: t("module.reload"), onClick: restart },
      }),
    ...(isStreaming
      ? { checkOn: (check: () => void) => ACCESS_EVENTS.forEach((type) => events.subscribe(type, check)) }
      : {}),
  });
}
