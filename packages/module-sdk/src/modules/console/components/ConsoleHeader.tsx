import { Search } from "lucide-react";
import type { JSX } from "react";
import type { INavigate } from "../interfaces/INavigate.ts";
import { AppShellHeader } from "../../components/components/AppShell.tsx";
import { Button } from "../../components/components/Button.tsx";
import { Kbd } from "../../components/components/Kbd.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleHeaderProps } from "../interfaces/IConsoleHeaderProps.ts";
import { ConsoleBreadcrumb } from "./ConsoleBreadcrumb.tsx";

/**
 * The header of the example console, with the breadcrumb and the search button.
 *
 * @param props See {@link IConsoleHeaderProps}.
 * @returns The header.
 */
export function ConsoleHeader({ page, server, onNavigate, onOpenPalette }: IConsoleHeaderProps): JSX.Element {
  const t = useConsoleText();
  const handleNavigate: INavigate = (target, serverId) => onNavigate(target, serverId);

  function handleSearchClick(): void {
    onOpenPalette();
  }

  return (
    <AppShellHeader>
      <ConsoleBreadcrumb page={page} server={server} onNavigate={handleNavigate} />
      <div className="ml-auto flex items-center gap-1">
        <Button size="sm" variant="ghost" onClick={handleSearchClick}>
          <Search /> {t("console.console.search")} <Kbd className="ml-1">{t("console.console.k")}</Kbd>
        </Button>
      </div>
    </AppShellHeader>
  );
}
