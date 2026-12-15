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
import { Avatar } from "../../components/Avatar.tsx";
import { Badge } from "../../components/Badge.tsx";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/Breadcrumb.tsx";
import { Button } from "../../components/Button.tsx";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "../../components/Command.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/DropdownMenu.tsx";
import { IconButton } from "../../components/IconButton.tsx";
import { Kbd } from "../../components/Kbd.tsx";
import { Tooltip } from "../../components/Tooltip.tsx";
import { AppShell, AppShellBody, AppShellHeader } from "../../layouts/AppShell.tsx";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from "../../layouts/Sidebar.tsx";
import { AuditLogPage } from "./AuditLogPage.tsx";
import { policies, servers, statusLabel, statusTone } from "./data.ts";
import { OverviewPage } from "./OverviewPage.tsx";
import { PoliciesPage } from "./PoliciesPage.tsx";
import { ServerDetailPage } from "./ServerDetailPage.tsx";
import { ServersPage } from "./ServersPage.tsx";
import { SettingsPage } from "./SettingsPage.tsx";

type ConsolePage = "overview" | "servers" | "server" | "policies" | "audit" | "settings";

export interface Navigate {
  (page: ConsolePage, serverId?: string): void;
}

const titles: Record<ConsolePage, string> = {
  overview: "Overview",
  servers: "Servers",
  server: "Servers",
  policies: "Policies",
  audit: "Audit log",
  settings: "Settings",
};

function ConsoleSidebar({ page, navigate }: { page: ConsolePage; navigate: Navigate }) {
  const item = (target: ConsolePage) => ({
    active: page === target || (target === "servers" && page === "server"),
    onClick: () => navigate(target),
  });
  return (
    <Sidebar>
      <SidebarHeader>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring">
            <Avatar name="Acme Corp" shape="square" size="md" />
            <span className="flex-1 truncate font-semibold">Acme Corp</span>
            <ChevronsUpDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Tenants</DropdownMenuLabel>
            <DropdownMenuItem>Acme Corp</DropdownMenuItem>
            <DropdownMenuItem>Acme Staging</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip content="Notifications" shortcut={["G", "N"]}>
          <IconButton label="Notifications" icon={<Bell />} size="sm" />
        </Tooltip>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem icon={<Inbox />} count={3} {...item("overview")} active={false}>
            Approvals
          </SidebarItem>
          <SidebarItem icon={<LayoutDashboard />} {...item("overview")}>
            Overview
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Gateway" collapsible>
          <SidebarItem icon={<Server />} count={servers.length} {...item("servers")}>
            Servers
          </SidebarItem>
          <SidebarItem icon={<Bot />}>Agents</SidebarItem>
          <SidebarItem icon={<Shield />} count={policies.length} {...item("policies")}>
            Policies
          </SidebarItem>
          <SidebarItem icon={<FileText />} {...item("audit")}>
            Audit log
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Access" collapsible>
          <SidebarItem icon={<Users />}>Members</SidebarItem>
          <SidebarItem icon={<KeyRound />} {...item("settings")} active={false}>
            API keys
          </SidebarItem>
          <SidebarItem icon={<Settings />} {...item("settings")}>
            Settings
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem icon={<CircleHelp />}>Help & docs</SidebarItem>
        <SidebarItem icon={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</SidebarItem>
      </SidebarFooter>
    </Sidebar>
  );
}

export interface ConsoleProps {
  initialPage?: ConsolePage;
}

/** A small, navigable admin console built only from @fundusstack/ui. */
export function Console({ initialPage = "overview" }: ConsoleProps): JSX.Element {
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
                      Servers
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
                <BreadcrumbPage>{titles[page]}</BreadcrumbPage>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => setPaletteOpen(true)}>
            <Search /> Search <Kbd className="ml-1">⌘K</Kbd>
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

      <CommandDialog title="Command menu" open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Search servers, policies or actions…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Servers">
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
                <Badge tone={statusTone[candidate.status]} dot className="ml-auto">
                  {statusLabel[candidate.status]}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Go to">
            {(["overview", "policies", "audit", "settings"] as const).map((target) => (
              <CommandItem
                key={target}
                onSelect={() => {
                  setPaletteOpen(false);
                  navigate(target);
                }}
              >
                {titles[target]}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => setPaletteOpen(false)}>
              <Plus /> Connect server <CommandShortcut>C S</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => setPaletteOpen(false)}>
              <Shield /> New policy <CommandShortcut>C P</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </AppShell>
  );
}
