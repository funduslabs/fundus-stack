import type { JSX } from "react";
import { CommandItem } from "../../components/components/Command.tsx";
import { PAGE_TITLES } from "../constants/PAGE_TITLES.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsolePageCommandItemProps } from "../interfaces/IConsolePageCommandItemProps.ts";

/**
 * An item of the example console's command menu that opens a page.
 *
 * @param props See {@link IConsolePageCommandItemProps}.
 * @returns The command item.
 */
export function ConsolePageCommandItem({ target, onNavigate }: IConsolePageCommandItemProps): JSX.Element {
  const t = useConsoleText();

  function handleSelect(): void {
    onNavigate(target);
  }

  return <CommandItem onSelect={handleSelect}>{t(PAGE_TITLES[target])}</CommandItem>;
}
