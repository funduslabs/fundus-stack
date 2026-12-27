import { Bell, CircleHelp } from "lucide-react";
import type { JSX } from "react";
import type { INavigate } from "../interfaces/INavigate.ts";
import { Avatar } from "../../components/components/Avatar.tsx";
import { IconButton } from "../../components/components/IconButton.tsx";
import { Sidebar, SidebarFooter, SidebarHeader } from "../../components/components/Sidebar.tsx";
import { SidebarItem } from "../../components/components/SidebarItem.tsx";
import { Tooltip } from "../../components/components/Tooltip.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleSidebarProps } from "../interfaces/IConsoleSidebarProps.ts";
import { ConsoleSidebarNav } from "./ConsoleSidebarNav.tsx";
import { ConsoleTenantMenu } from "./ConsoleTenantMenu.tsx";

/**
 * The sidebar of the example console, with the tenant menu, the navigation and the signed-in member.
 *
 * @param props See {@link IConsoleSidebarProps}.
 * @returns The sidebar.
 */
export function ConsoleSidebar({ page, onNavigate }: IConsoleSidebarProps): JSX.Element {
  const t = useConsoleText();
  const handleNavigate: INavigate = (target, serverId) => onNavigate(target, serverId);
  return (
    <Sidebar>
      <SidebarHeader>
        <ConsoleTenantMenu />
        <Tooltip content={t("console.console.notifications")} shortcut={["G", "N"]}>
          <IconButton label={t("console.console.notifications")} icon={<Bell />} size="sm" />
        </Tooltip>
      </SidebarHeader>
      <ConsoleSidebarNav page={page} onNavigate={handleNavigate} />
      <SidebarFooter>
        <SidebarItem icon={<CircleHelp />}>{t("console.console.helpDocs")}</SidebarItem>
        <SidebarItem icon={<Avatar name={t("console.console.adaLovelace")} size="sm" />}>
          {t("console.console.adaLovelace")}
        </SidebarItem>
      </SidebarFooter>
    </Sidebar>
  );
}
