import { AppShell, AppShellBody, AppShellTopBar, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IStartupLoadingPageProps } from "../interfaces/IStartupLoadingPageProps.ts";
import { PageSkeleton } from "./PageSkeleton.tsx";
import { ShellSidebarSkeleton } from "./ShellSidebarSkeleton.tsx";

/**
 * The console while it waits for the modules of the tenant (at most 3 s, or
 * for the module of the page opened): its frame with placeholders in the top
 * bar, the sidebar and the page.
 *
 * @param props The texts.
 * @returns The page.
 */
export function StartupLoadingPage({ i18n }: IStartupLoadingPageProps): JSX.Element {
  const topBar = (
    <AppShellTopBar
      start={
        <>
          <Skeleton className="size-6 shrink-0" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="ms-3 hidden h-4 w-24 sm:block" />
        </>
      }
      center={<Skeleton className="h-8 w-8 sm:w-full" />}
      end={<Skeleton className="size-7 rounded-full" />}
    />
  );
  return (
    <AppShell topBar={topBar} sidebar={<ShellSidebarSkeleton />}>
      <AppShellBody>
        <h1 className="sr-only">{i18n.fixed("startup.loadingTitle")}</h1>
        <PageSkeleton label={i18n.t("common.loading")} />
      </AppShellBody>
    </AppShell>
  );
}
