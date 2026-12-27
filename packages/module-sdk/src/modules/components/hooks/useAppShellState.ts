import { useState } from "react";
import type { IAppShellState } from "../interfaces/IAppShellState.ts";
import type { IAppShellStateArgs } from "../interfaces/IAppShellStateArgs.ts";
import { useControllableOpen } from "./useControllableOpen.ts";

/**
 * The state of an `AppShell`: its drawer, which bars there are and the
 * place where a `SaveBar` appears.
 *
 * @param args The props of the shell it depends on.
 * @returns The state.
 */
export function useAppShellState(args: IAppShellStateArgs): IAppShellState {
  const { sidebar, topBar, isMobileNavOpen, onMobileNavOpenChange } = args;
  const [isOpen, setMobileNavOpen] = useControllableOpen(isMobileNavOpen, onMobileNavOpenChange);
  const [footer, setFooter] = useState<HTMLDivElement | null>(null);
  const hasSidebar = sidebar !== undefined && sidebar !== null && sidebar !== false;
  return {
    shell: { setMobileNavOpen, hasTopBar: topBar !== undefined, hasSidebar, footer },
    isOpen,
    setFooter,
  };
}
