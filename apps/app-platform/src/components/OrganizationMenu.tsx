import {
  AppShellTopBarItem,
  Avatar,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  NavigationIcon,
} from "@fundusstack/ui";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { Fragment } from "react";
import { useHost } from "../providers/HostProvider.tsx";
import { hostNavigationOf, sectionsOf } from "../router/hostNavigationOf.ts";
import { isActivePath } from "../hooks/useCurrentModule.ts";

/** The tenant's avatar and name, as the menu's button shows them and as plain text without a menu. */
function Tenant({ name }: { name: string }) {
  return (
    <>
      <Avatar name={name} shape="square" size="md" />
      <span className="hidden truncate font-semibold sm:block" data-testid="tenant-name">
        {name}
      </span>
    </>
  );
}

/**
 * The organization menu at the left of the top bar: the tenant's name; its
 * menu lists the organization's pages the user may see (users, teams,
 * roles, settings and so on). The sidebar shows those pages only inside the
 * organization's area. Without any of them the name is plain text.
 */
export function OrganizationMenu() {
  const { i18n, session } = useHost();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const pages = hostNavigationOf("organization", session.permissions);
  const name = session.tenant.name;
  if (pages.length === 0) {
    return (
      <span className="flex h-8 min-w-0 items-center gap-2 px-1.5 text-base">
        <Tenant name={name} />
      </span>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem aria-label={i18n.t("shell.organizationMenu", { name })}>
          <Tenant name={name} />
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <div className="flex min-w-0 items-center gap-2.5 px-2.5 py-2">
          <Avatar name={name} shape="square" size="lg" />
          <span className="truncate text-md font-semibold">{name}</span>
        </div>
        {sectionsOf(pages).map(({ section, entries }) => (
          <Fragment key={section ?? "other"}>
            <DropdownMenuSeparator />
            {entries.map((entry) => (
              <DropdownMenuItem
                key={entry.id}
                onSelect={() => void navigate({ to: entry.path })}
                aria-current={isActivePath(pathname, entry.path) ? "page" : undefined}
              >
                <NavigationIcon name={entry.icon} />
                <span className="flex-1 truncate">{entry.label(i18n)}</span>
              </DropdownMenuItem>
            ))}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
