import {
  AppShellTopBarItem,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@fundusstack/module-sdk/components";
import { Fragment, type JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import { useProductSettingsPages } from "../hooks/useProductSettingsPages.ts";
import { hostNavigationOf } from "../services/hostNavigationOf.ts";
import { sectionsOf } from "../services/sectionsOf.ts";
import { OrganizationLogo } from "./OrganizationLogo.tsx";
import { OrganizationMenuItem } from "./OrganizationMenuItem.tsx";
import { TenantName } from "./TenantName.tsx";

/**
 * The organization menu at the left of the top bar: the tenant's logo and name; its
 * menu lists the organization's pages the user may see (users, teams,
 * roles, settings and so on). The sidebar shows those pages only inside the
 * organization's area. Without any of them the name is plain text.
 *
 * @returns The menu, or the tenant's name.
 */
export function OrganizationMenu(): JSX.Element {
  const { i18n, session } = useHost();
  const hasProductSettings = useProductSettingsPages().length > 0;
  const pages = hostNavigationOf("organization", session.permissions, hasProductSettings);
  const name = session.tenant.name;
  if (pages.length === 0) {
    return (
      <span className="flex h-8 min-w-0 items-center gap-2 px-1.5 text-base">
        <TenantName name={name} />
      </span>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <AppShellTopBarItem aria-label={i18n.t("shell.organizationMenu", { name })}>
          <TenantName name={name} />
        </AppShellTopBarItem>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 px-2.5 py-2">
          <OrganizationLogo size="lg" isDecorative />
          <span className="max-w-full truncate text-md font-semibold">{name}</span>
        </div>
        {sectionsOf(pages).map(({ section, entries }) => (
          <Fragment key={section ?? "other"}>
            <DropdownMenuSeparator />
            {entries.map((entry) => (
              <OrganizationMenuItem key={entry.id} entry={entry} />
            ))}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
