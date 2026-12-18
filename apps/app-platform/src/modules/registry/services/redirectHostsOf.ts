import type { IApplication } from "@fundusstack/platform-sdk";
import { hostOf } from "./hostOf.ts";

/**
 * The hosts an application redirects to, which tell look-alike applications apart.
 *
 * @param application The application.
 * @returns Each host once, in the order of its redirect URIs.
 */
export function redirectHostsOf(application: Pick<IApplication, "redirectUris">): string[] {
  const hosts = (application.redirectUris ?? []).flatMap((uri) => {
    const host = hostOf(uri);
    return host.isOk ? [host.value] : [];
  });
  return [...new Set(hosts)];
}
