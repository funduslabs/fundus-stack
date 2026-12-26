import type { JSX } from "react";
import type { INavigate } from "../interfaces/INavigate.ts";
import type { IConsolePageContentProps } from "../interfaces/IConsolePageContentProps.ts";
import { AuditLogPage } from "./AuditLogPage.tsx";
import { OverviewPage } from "./OverviewPage.tsx";
import { PoliciesPage } from "./PoliciesPage.tsx";
import { ServerDetailPage } from "./ServerDetailPage.tsx";
import { ServersPage } from "./ServersPage.tsx";
import { SettingsPage } from "./SettingsPage.tsx";

/**
 * The open page of the example console.
 *
 * @param props See {@link IConsolePageContentProps}.
 * @returns The page.
 */
export function ConsolePageContent({ page, server, onNavigate }: IConsolePageContentProps): JSX.Element {
  const handleNavigate: INavigate = (target, serverId) => onNavigate(target, serverId);
  if (page === "overview") return <OverviewPage onNavigate={handleNavigate} />;
  if (page === "servers") return <ServersPage onNavigate={handleNavigate} />;
  if (page === "server") return <ServerDetailPage server={server} />;
  if (page === "policies") return <PoliciesPage />;
  if (page === "audit") return <AuditLogPage />;
  return <SettingsPage />;
}
