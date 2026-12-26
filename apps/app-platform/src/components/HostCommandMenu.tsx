import { CommandMenu, CommandMenuTrigger, useCommandMenuShortcut } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useCommandGroups } from "../hooks/useCommandGroups.ts";
import { useHost } from "../hooks/useHost.ts";

/**
 * The console's command menu and the search button in the top bar that opens it; ⌘K or
 * Ctrl+K opens and closes it anywhere in the console. It goes to every page
 * of the sidebar, opens users, teams, roles, service accounts, applications
 * and webhooks the platform finds, and runs the platform's actions and the
 * products' commands.
 *
 * @returns The trigger and the menu.
 */
export function HostCommandMenu(): JSX.Element {
  const { i18n } = useHost();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { groups, isSearching } = useCommandGroups(search);
  useCommandMenuShortcut(() => setIsOpen((current) => !current));
  const handleClick = (): void => setIsOpen(true);
  return (
    <>
      <CommandMenuTrigger label={i18n.t("commandMenu.open")} className="sm:w-full" onClick={handleClick} />
      <CommandMenu
        open={isOpen}
        onOpenChange={setIsOpen}
        groups={groups}
        search={search}
        onSearchChange={setSearch}
        isLoading={isSearching}
        placeholder={i18n.t("commandMenu.placeholder")}
      />
    </>
  );
}
