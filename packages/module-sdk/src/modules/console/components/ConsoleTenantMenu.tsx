import { ChevronsUpDown, LogOut } from "lucide-react";
import type { JSX } from "react";
import { Avatar } from "../../components/components/Avatar.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/components/DropdownMenu.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The menu at the top of the example console's sidebar that switches the tenant.
 *
 * @returns The menu.
 */
export function ConsoleTenantMenu(): JSX.Element {
  const t = useConsoleText();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring">
        <Avatar name={t("console.console.acmeCorp")} shape="square" size="md" />
        <span className="flex-1 truncate font-semibold">{t("console.console.acmeCorp")}</span>
        <ChevronsUpDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>{t("console.console.tenants")}</DropdownMenuLabel>
        <DropdownMenuItem>{t("console.console.acmeCorp")}</DropdownMenuItem>
        <DropdownMenuItem>{t("console.console.acmeStaging")}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOut /> {t("console.console.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
