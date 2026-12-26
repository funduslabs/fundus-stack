import {
  Bot,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Server,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import type { JSX } from "react";
import { SidebarContent } from "../../components/components/Sidebar.tsx";
import { SidebarGroup } from "../../components/components/SidebarGroup.tsx";
import { SidebarItem } from "../../components/components/SidebarItem.tsx";
import { POLICIES } from "../constants/POLICIES.ts";
import { SERVERS } from "../constants/SERVERS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleSidebarNavProps } from "../interfaces/IConsoleSidebarNavProps.ts";
import { ConsoleNavItem } from "./ConsoleNavItem.tsx";

/**
 * The navigation in the example console's sidebar.
 *
 * @param props See {@link IConsoleSidebarNavProps}.
 * @returns The groups of navigation items.
 */
export function ConsoleSidebarNav({ page, onNavigate }: IConsoleSidebarNavProps): JSX.Element {
  const t = useConsoleText();
  const shared = { page, onNavigate };
  return (
    <SidebarContent>
      <SidebarGroup>
        <ConsoleNavItem {...shared} target="overview" icon={<Inbox />} count={3} canBeActive={false}>
          {t("console.console.approvals")}
        </ConsoleNavItem>
        <ConsoleNavItem {...shared} target="overview" icon={<LayoutDashboard />}>
          {t("console.console.overview")}
        </ConsoleNavItem>
      </SidebarGroup>
      <SidebarGroup label={t("console.console.gateway")} isCollapsible>
        <ConsoleNavItem {...shared} target="servers" icon={<Server />} count={SERVERS.length}>
          {t("console.console.servers")}
        </ConsoleNavItem>
        <SidebarItem icon={<Bot />}>{t("console.console.agents")}</SidebarItem>
        <ConsoleNavItem {...shared} target="policies" icon={<Shield />} count={POLICIES.length}>
          {t("console.console.policies")}
        </ConsoleNavItem>
        <ConsoleNavItem {...shared} target="audit" icon={<FileText />}>
          {t("console.console.auditLog")}
        </ConsoleNavItem>
      </SidebarGroup>
      <SidebarGroup label={t("console.console.access")} isCollapsible>
        <SidebarItem icon={<Users />}>{t("console.console.members")}</SidebarItem>
        <ConsoleNavItem {...shared} target="settings" icon={<KeyRound />} canBeActive={false}>
          {t("console.console.apiKeys")}
        </ConsoleNavItem>
        <ConsoleNavItem {...shared} target="settings" icon={<Settings />}>
          {t("console.console.settings")}
        </ConsoleNavItem>
      </SidebarGroup>
    </SidebarContent>
  );
}
