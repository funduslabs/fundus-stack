import { useRef } from "react";
import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";

/**
 * Remembers the item chosen in a `CommandMenu` and runs it once the menu has
 * closed, so the focus is back where it was.
 *
 * @returns The function that remembers an item, and the one that runs it.
 */
export function useChosenCommand(): readonly [(item: ICommandMenuItem) => void, () => void] {
  const chosen = useRef<ICommandMenuItem | undefined>(undefined);
  function remember(item: ICommandMenuItem): void {
    chosen.current = item;
  }
  function run(): void {
    const item = chosen.current;
    chosen.current = undefined;
    // After the dialog has given focus back, so a dialog the item opens returns it there.
    if (item !== undefined) setTimeout(item.onSelect, 0);
  }
  return [remember, run];
}
