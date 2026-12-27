import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import { Spinner } from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useOrganizationPluginPages } from "../hooks/useOrganizationPluginPages.ts";
import { NotFoundPage } from "./NotFoundPage.tsx";

/**
 * A page of a module at `/organization/<path>`, a plugin of
 * `platform.organization.pages`. An address no enabled plugin has is not
 * found, once every module has arrived or failed.
 *
 * @returns The page.
 */
export function OrganizationPluginPage(): JSX.Element {
  const { i18n, modules } = useHost();
  const pathname = useLocation({ select: (location) => location.pathname.replace(/\/$/u, "") });
  const page = useOrganizationPluginPages().find(({ path }) => path === pathname);
  if (page === undefined) {
    const isLoading = modules.some(({ status }) => status === "loading");
    return isLoading ? <Spinner label={i18n.t("common.loading")} /> : <NotFoundPage />;
  }
  const failedModules = modules
    .filter(({ status }) => status === "unavailable" || status === "defective")
    .map(({ module }) => module.slug);
  return <page.Component key={page.key} platformVersion={SDK_VERSION} failedModules={failedModules} />;
}
