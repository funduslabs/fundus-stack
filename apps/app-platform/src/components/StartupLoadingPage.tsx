import { Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IStartupLoadingPageProps } from "../interfaces/IStartupLoadingPageProps.ts";

/**
 * The full-page loading screen while the console waits for the modules
 * of the tenant (at most 3 s, or for the module of the page opened).
 *
 * @param props The texts.
 * @returns The page.
 */
export function StartupLoadingPage({ i18n }: IStartupLoadingPageProps): JSX.Element {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface text-3xl text-fg-muted">
      <h1 className="sr-only">{i18n.fixed("startup.loadingTitle")}</h1>
      <Spinner label={i18n.t("common.loading")} />
    </main>
  );
}
