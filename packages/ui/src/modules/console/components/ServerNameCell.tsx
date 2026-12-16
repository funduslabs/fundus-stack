import type { JSX } from "react";
import type { IServerNameCellProps } from "../interfaces/IServerNameCellProps.ts";

/**
 * The name and ID of a server in the example console's table of servers; the name opens the server.
 *
 * @param props See {@link IServerNameCellProps}.
 * @returns The cell's content.
 */
export function ServerNameCell({ server, onNavigate }: IServerNameCellProps): JSX.Element {
  function handleClick(): void {
    onNavigate("server", server.id);
  }

  return (
    <div className="flex flex-col">
      <button
        type="button"
        className="self-start rounded-xs font-medium hover:underline focus-ring"
        onClick={handleClick}
      >
        {server.name}
      </button>
      <span className="font-mono text-xs text-fg-muted">{server.id}</span>
    </div>
  );
}
