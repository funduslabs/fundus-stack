import { Spinner } from "@fundusstack/ui";
import type { HostI18n } from "../services/createHostI18n.ts";

/**
 * The full-page loading screen while the console waits for the modules
 * of the tenant (at most 3 s, or for the module of the page opened).
 */
export function StartupLoadingPage({ i18n }: { i18n: HostI18n }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface text-3xl text-fg-muted">
      <h1 className="sr-only">{i18n.t("startup.loadingTitle")}</h1>
      <Spinner label={i18n.t("common.loading")} />
    </main>
  );
}
