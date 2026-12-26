import { Plus, Shield } from "lucide-react";
import type { JSX } from "react";
import { CommandGroup, CommandItem, CommandShortcut } from "../../components/components/Command.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleActionCommandsProps } from "../interfaces/IConsoleActionCommandsProps.ts";

/**
 * The actions in the example console's command menu.
 *
 * @param props See {@link IConsoleActionCommandsProps}.
 * @returns The group of action items.
 */
export function ConsoleActionCommands({ onSelect }: IConsoleActionCommandsProps): JSX.Element {
  const t = useConsoleText();
  function handleSelect(): void {
    onSelect();
  }
  return (
    <CommandGroup heading={t("console.console.actions")}>
      <CommandItem onSelect={handleSelect}>
        <Plus /> {t("console.console.connectServer")}{" "}
        <CommandShortcut>{t("console.console.cS")}</CommandShortcut>
      </CommandItem>
      <CommandItem onSelect={handleSelect}>
        <Shield /> {t("console.console.newPolicy")}{" "}
        <CommandShortcut>{t("console.console.cP")}</CommandShortcut>
      </CommandItem>
    </CommandGroup>
  );
}
