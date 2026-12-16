import type { IMcpServer } from "../interfaces/IMcpServer.ts";

/**
 * Keeps the servers of the example console that the server list's filters let through.
 *
 * @param servers The servers to filter.
 * @param view `all` for every server, any other value for the servers that are not healthy.
 * @param query Text that the name of every kept server contains.
 * @returns The kept servers, in their order.
 */
export function filterServers(
  servers: readonly IMcpServer[],
  view: string,
  query: string,
): readonly IMcpServer[] {
  return servers
    .filter((server) => view === "all" || server.status !== "healthy")
    .filter((server) => server.name.includes(query.toLowerCase()));
}
