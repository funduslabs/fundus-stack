import type { JSX } from "react";
import { Avatar } from "../../components/components/Avatar.tsx";
import type { IServerOwnerCellProps } from "../interfaces/IServerOwnerCellProps.ts";

/**
 * The owner of a server in the example console's table of servers.
 *
 * @param props See {@link IServerOwnerCellProps}.
 * @returns The owner's avatar and name.
 */
export function ServerOwnerCell({ owner }: IServerOwnerCellProps): JSX.Element {
  return (
    <span className="flex items-center gap-2 text-fg-muted">
      <Avatar name={owner} size="sm" />
      {owner}
    </span>
  );
}
