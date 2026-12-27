import { Ellipsis } from "lucide-react";
import type { JSX } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/components/DropdownMenu.tsx";
import { IconButton } from "../../components/components/IconButton.tsx";
import { toast } from "../../components/services/toast.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerActionsMenuProps } from "../interfaces/IServerActionsMenuProps.ts";

/**
 * The menu of actions on a server in the example console's table of servers.
 *
 * @param props See {@link IServerActionsMenuProps}.
 * @returns The menu.
 */
export function ServerActionsMenu({ server, onNavigate }: IServerActionsMenuProps): JSX.Element {
  const t = useConsoleText();
  function handleOpen(): void {
    onNavigate("server", server.id);
  }
  function handleDisable(): void {
    toast(t("console.serversPage.disabled", { server: server.name }));
  }
  function handleRemove(): void {
    toast(t("console.serversPage.removed", { server: server.name }), { variant: "error" });
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          label={t("console.serversPage.actionsFor", { server: server.name })}
          icon={<Ellipsis />}
          size="sm"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={handleOpen}>{t("console.serversPage.open")}</DropdownMenuItem>
        <DropdownMenuItem onSelect={handleDisable}>{t("console.serversPage.disable")}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger" onSelect={handleRemove}>
          {t("console.serversPage.remove")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
