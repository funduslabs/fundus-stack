import { Server } from "lucide-react";
import type { JSX } from "react";
import { CommandItem } from "../../components/components/Command.tsx";
import type { IConsoleServerCommandItemProps } from "../interfaces/IConsoleServerCommandItemProps.ts";
import { ServerStatusBadge } from "./ServerStatusBadge.tsx";

/**
 * An item of the example console's command menu that opens a server.
 *
 * @param props See {@link IConsoleServerCommandItemProps}.
 * @returns The command item.
 */
export function ConsoleServerCommandItem({
  server,
  onNavigate,
}: IConsoleServerCommandItemProps): JSX.Element {
  function handleSelect(): void {
    onNavigate("server", server.id);
  }

  return (
    <CommandItem value={server.name} onSelect={handleSelect}>
      <Server /> {server.name}
      <ServerStatusBadge status={server.status} className="ml-auto" />
    </CommandItem>
  );
}
