import { useState, type JSX } from "react";
import { AppShell, AppShellBody } from "../../components/components/AppShell.tsx";
import { SERVERS } from "../constants/SERVERS.ts";
import { usePaletteShortcut } from "../hooks/usePaletteShortcut.ts";
import type { IConsolePage } from "../interfaces/IConsolePage.ts";
import type { IConsoleProps } from "../interfaces/IConsoleProps.ts";
import { ConsoleCommandMenu } from "./ConsoleCommandMenu.tsx";
import { ConsoleHeader } from "./ConsoleHeader.tsx";
import { ConsolePageContent } from "./ConsolePageContent.tsx";
import { ConsoleSidebar } from "./ConsoleSidebar.tsx";

/**
 * A small, navigable admin console built only from @fundusstack/module-sdk/components.
 *
 * @param props See {@link IConsoleProps}.
 * @returns The console with its sidebar, header, page and command menu.
 */
export function Console({ initialPage = "overview" }: IConsoleProps): JSX.Element {
  const [page, setPage] = useState<IConsolePage>(initialPage);
  const [serverId, setServerId] = useState<string>(SERVERS[0].id);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const server = SERVERS.find((candidate) => candidate.id === serverId) ?? SERVERS[0];
  usePaletteShortcut(setIsPaletteOpen);

  function handleNavigate(target: IConsolePage, id?: string): void {
    if (id) setServerId(id);
    setPage(target);
  }

  function handleOpenPalette(): void {
    setIsPaletteOpen(true);
  }

  function handlePaletteOpenChange(isOpen: boolean): void {
    setIsPaletteOpen(isOpen);
  }

  return (
    <AppShell sidebar={<ConsoleSidebar page={page} onNavigate={handleNavigate} />}>
      <ConsoleHeader
        page={page}
        server={server}
        onNavigate={handleNavigate}
        onOpenPalette={handleOpenPalette}
      />
      <AppShellBody>
        <ConsolePageContent page={page} server={server} onNavigate={handleNavigate} />
      </AppShellBody>
      <ConsoleCommandMenu
        isOpen={isPaletteOpen}
        onOpenChange={handlePaletteOpenChange}
        onNavigate={handleNavigate}
      />
    </AppShell>
  );
}
