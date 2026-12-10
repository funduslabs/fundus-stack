import { CommandMenu, CommandMenuTrigger, useCommandMenuShortcut } from "@funduslabs/ui";
import { useState } from "react";
import { useHost } from "../host/HostContext.tsx";
import { useCommandGroups } from "./useCommandGroups.ts";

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
      <CommandMenuTrigger
        label={i18n.t("commandMenu.open")}
        className="w-full sm:w-full"
        onClick={handleClick}
      />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        search={search}
        onSearchChange={setSearch}
        loading={isSearching}
        labels={{
          title: i18n.t("commandMenu.title"),
          placeholder: i18n.t("commandMenu.placeholder"),
          empty: i18n.t("commandMenu.empty"),
          searching: i18n.t("commandMenu.searching"),
          navigate: i18n.t("commandMenu.navigate"),
          select: i18n.t("commandMenu.select"),
          close: i18n.t("commandMenu.close"),
        }}
      />
    </>
  );
}
