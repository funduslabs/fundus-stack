import type { IDataTableSort } from "../../components/interfaces/IDataTableSort.ts";
import type { IMcpServer } from "../interfaces/IMcpServer.ts";

/** The value of the server list's column `columnId` for `server`. */
function sortValue(server: IMcpServer, columnId: string): string | number {
  switch (columnId) {
    case "name":
      return server.name;
    case "status":
      return server.status;
    case "tools":
      return server.tools;
    case "calls":
      return server.calls;
    default:
      return "";
  }
}

/** -1, 0 or 1 as `first` sorts before, with or after `second`. */
function compare(first: string | number, second: string | number): number {
  if (first < second) return -1;
  if (first > second) return 1;
  return 0;
}

/**
 * Sorts servers of the example console by a column of the server list.
 *
 * @param servers The servers to sort.
 * @param sort The column and direction, or `null` to keep the order.
 * @returns The sorted servers.
 */
export function sortServers(
  servers: readonly IMcpServer[],
  sort: IDataTableSort | null,
): readonly IMcpServer[] {
  if (!sort) return servers;
  return servers.toSorted((a, b) => {
    const order = compare(sortValue(a, sort.columnId), sortValue(b, sort.columnId));
    return sort.direction === "asc" ? order : -order;
  });
}
