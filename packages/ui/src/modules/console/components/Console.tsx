import { useConsoleText } from "../hooks/useConsoleText.ts";
import {
  Bell,
  Bot,
  ChevronsUpDown,
  CircleHelp,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Server,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { Avatar } from "../../../components/Avatar.tsx";
import { Badge } from "../../../components/Badge.tsx";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../components/Breadcrumb.tsx";
import { Button } from "../../../components/Button.tsx";
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "../../../components/Command.tsx";
import { CommandDialog } from "../../../components/CommandDialog.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/DropdownMenu.tsx";
import { IconButton } from "../../../components/IconButton.tsx";
import { Kbd } from "../../../components/Kbd.tsx";
import { Tooltip } from "../../../components/Tooltip.tsx";
import { AppShell, AppShellBody, AppShellHeader } from "../../../components/AppShell.tsx";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "../../../components/Sidebar.tsx";
import { SidebarGroup } from "../../../components/SidebarGroup.tsx";
import { SidebarItem } from "../../../components/SidebarItem.tsx";
import { AuditLogPage } from "./AuditLogPage.tsx";
import { policies, servers, statusLabel, statusTone } from "../constants/data.ts";
import { OverviewPage } from "./OverviewPage.tsx";
import { PoliciesPage } from "./PoliciesPage.tsx";
import { ServerDetailPage } from "./ServerDetailPage.tsx";
import { ServersPage } from "./ServersPage.tsx";
import { SettingsPage } from "./SettingsPage.tsx";

type ConsolePage = "overview" | "servers" | "server" | "policies" | "audit" | "settings";

export interface Navigate {
  (page: ConsolePage, serverId?: string): void;
}

const TITLES = {
  overview: "console.console.overview",
  servers: "console.console.servers",
  server: "console.console.servers",
  policies: "console.console.policies",
  audit: "console.console.auditLog",
  settings: "console.console.settings",
} as const satisfies Record<ConsolePage, string>;

function ConsoleSidebar({ page, navigate }: { page: ConsolePage; navigate: Navigate }) {
  const t = useConsoleText();
  const item = (target: ConsolePage) => ({
    active: page === target || (target === "servers" && page === "server"),
    onClick: () => navigate(target),
  });
  return (
    <Sidebar>
      <SidebarHeader>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring">
            <Avatar name={t("console.console.acmeCorp")} shape="square" size="md" />
            <span className="flex-1 truncate font-semibold">{t("console.console.acmeCorp")}</span>
            <ChevronsUpDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>{t("console.console.tenants")}</DropdownMenuLabel>
            <DropdownMenuItem>{t("console.console.acmeCorp")}</DropdownMenuItem>
            <DropdownMenuItem>{t("console.console.acmeStaging")}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut /> {t("console.console.signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip content={t("console.console.notifications")} shortcut={["G", "N"]}>
          <IconButton label={t("console.console.notifications")} icon={<Bell />} size="sm" />
        </Tooltip>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem icon={<Inbox />} count={3} {...item("overview")} isActive={false}>
            {t("console.console.approvals")}
          </SidebarItem>
          <SidebarItem icon={<LayoutDashboard />} {...item("overview")}>
            {t("console.console.overview")}
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label={t("console.console.gateway")} isCollapsible>
          <SidebarItem icon={<Server />} count={servers.length} {...item("servers")}>
            {t("console.console.servers")}
          </SidebarItem>
          <SidebarItem icon={<Bot />}>{t("console.console.agents")}</SidebarItem>
          <SidebarItem icon={<Shield />} count={policies.length} {...item("policies")}>
            {t("console.console.policies")}
          </SidebarItem>
          <SidebarItem icon={<FileText />} {...item("audit")}>
            {t("console.console.auditLog")}
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label={t("console.console.access")} isCollapsible>
          <SidebarItem icon={<Users />}>{t("console.console.members")}</SidebarItem>
          <SidebarItem icon={<KeyRound />} {...item("settings")} isActive={false}>
            {t("console.console.apiKeys")}
          </SidebarItem>
          <SidebarItem icon={<Settings />} {...item("settings")}>
            {t("console.console.settings")}
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem icon={<CircleHelp />}>{t("console.console.helpDocs")}</SidebarItem>
        <SidebarItem icon={<Avatar name={t("console.console.adaLovelace")} size="sm" />}>
          {t("console.console.adaLovelace")}
        </SidebarItem>
      </SidebarFooter>
    </Sidebar>
  );
}

export interface ConsoleProps {
  initialPage?: ConsolePage;
}

/** A small, navigable admin console built only from @fundusstack/ui. */
export function Console({ initialPage = "overview" }: ConsoleProps): JSX.Element {
  const t = useConsoleText();
  const [page, setPage] = useState<ConsolePage>(initialPage);
  const [serverId, setServerId] = useState(servers[0]?.id ?? "");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const server = servers.find((candidate) => candidate.id === serverId) ?? servers[0];

  const navigate: Navigate = (target, id) => {
    if (id) setServerId(id);
    setPage(target);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AppShell sidebar={<ConsoleSidebar page={page} navigate={navigate} />}>
      <AppShellHeader>
        <Breadcrumb>
          <BreadcrumbList>
            {page === "server" && server ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <button type="button" onClick={() => navigate("servers")}>
                      {t("console.console.servers")}
                    </button>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{server.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              <BreadcrumbItem>
                <BreadcrumbPage>{t(TITLES[page])}</BreadcrumbPage>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => setPaletteOpen(true)}>
            <Search /> {t("console.console.search")} <Kbd className="ml-1">{t("console.console.k")}</Kbd>
          </Button>
        </div>
      </AppShellHeader>
      <AppShellBody>
        {page === "overview" && <OverviewPage navigate={navigate} />}
        {page === "servers" && <ServersPage navigate={navigate} />}
        {page === "server" && server && <ServerDetailPage server={server} />}
        {page === "policies" && <PoliciesPage />}
        {page === "audit" && <AuditLogPage />}
        {page === "settings" && <SettingsPage />}
      </AppShellBody>

      <CommandDialog
        title={t("console.console.commandMenu")}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
      >
        <CommandInput placeholder={t("console.console.searchServersPoliciesOrActions")} />
        <CommandList>
          <CommandEmpty>{t("console.console.noResults")}</CommandEmpty>
          <CommandGroup heading={t("console.console.servers")}>
            {servers.map((candidate) => (
              <CommandItem
                key={candidate.id}
                value={candidate.name}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate("server", candidate.id);
                }}
              >
                <Server /> {candidate.name}
                <Badge tone={statusTone[candidate.status]} hasDot className="ml-auto">
                  {statusLabel[candidate.status]}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading={t("console.console.goTo")}>
            {(["overview", "policies", "audit", "settings"] as const).map((target) => (
              <CommandItem
                key={target}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate(target);
                }}
              >
                {t(TITLES[target])}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading={t("console.console.actions")}>
            <CommandItem onSelect={() => setPaletteOpen(false)}>
              <Plus /> {t("console.console.connectServer")}{" "}
              <CommandShortcut>{t("console.console.cS")}</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => setPaletteOpen(false)}>
              <Shield /> {t("console.console.newPolicy")}{" "}
              <CommandShortcut>{t("console.console.cP")}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </AppShell>
  );
}
