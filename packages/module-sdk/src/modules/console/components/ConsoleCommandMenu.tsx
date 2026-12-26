import type { JSX } from "react";
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "../../components/components/Command.tsx";
import { CommandDialog } from "../../components/components/CommandDialog.tsx";
import { COMMAND_PAGES } from "../constants/COMMAND_PAGES.ts";
import { SERVERS } from "../constants/SERVERS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleCommandMenuProps } from "../interfaces/IConsoleCommandMenuProps.ts";
import type { IConsolePage } from "../interfaces/IConsolePage.ts";
import { ConsoleActionCommands } from "./ConsoleActionCommands.tsx";
import { ConsolePageCommandItem } from "./ConsolePageCommandItem.tsx";
import { ConsoleServerCommandItem } from "./ConsoleServerCommandItem.tsx";

/**
 * The command menu of the example console, opened with ⌘K or the search button.
 *
 * @param props See {@link IConsoleCommandMenuProps}.
 * @returns The command menu.
 */
export function ConsoleCommandMenu({
  isOpen,
  onOpenChange,
  onNavigate,
}: IConsoleCommandMenuProps): JSX.Element {
  const t = useConsoleText();
  function handleOpenChange(isNowOpen: boolean): void {
    onOpenChange(isNowOpen);
  }
  function handleClose(): void {
    onOpenChange(false);
  }

  function handleNavigate(target: IConsolePage, serverId?: string): void {
    onOpenChange(false);
    onNavigate(target, serverId);
  }

  return (
    <CommandDialog title={t("console.console.commandMenu")} open={isOpen} onOpenChange={handleOpenChange}>
      <CommandInput placeholder={t("console.console.searchServersPoliciesOrActions")} />
      <CommandList>
        <CommandEmpty>{t("console.console.noResults")}</CommandEmpty>
        <CommandGroup heading={t("console.console.servers")}>
          {SERVERS.map((server) => (
            <ConsoleServerCommandItem key={server.id} server={server} onNavigate={handleNavigate} />
          ))}
        </CommandGroup>
        <CommandGroup heading={t("console.console.goTo")}>
          {COMMAND_PAGES.map((target) => (
            <ConsolePageCommandItem key={target} target={target} onNavigate={handleNavigate} />
          ))}
        </CommandGroup>
        <ConsoleActionCommands onSelect={handleClose} />
      </CommandList>
    </CommandDialog>
  );
}
