import { CommandMenu, CommandMenuTrigger, useCommandMenuShortcut } from "@fundusstack/ui";
import { useState } from "react";
import { useHost } from "../providers/HostProvider.tsx";
import { useCommandGroups } from "../hooks/useCommandGroups.ts";

/**
 * The console's command menu and the search button in the top bar that opens it; ⌘K or
 * Ctrl+K opens and closes it anywhere in the console. It goes to every page
 * of the sidebar, opens users, teams, roles, service accounts, applications
 * and webhooks the platform finds, and runs the platform's actions and the
 * products' commands.
 */
export function HostCommandMenu() {
  const { i18n } = useHost();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { groups, isSearching } = useCommandGroups(search);
  useCommandMenuShortcut(() => setOpen((current) => !current));
  const handleClick = () => setOpen(true);
  return (
    <>
      <CommandMenuTrigger label={i18n.t("commandMenu.open")} className="sm:w-full" onClick={handleClick} />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        search={search}
        onSearchChange={setSearch}
        isLoading={isSearching}
        placeholder={i18n.t("commandMenu.placeholder")}
      />
    </>
  );
}
