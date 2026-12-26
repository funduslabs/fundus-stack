import { useState, type JSX } from "react";
import { Card } from "../../components/components/Card.tsx";
import { DataTable } from "../../components/components/DataTable.tsx";
import type { IDataTableSort } from "../../components/interfaces/IDataTableSort.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { useServerColumns } from "../hooks/useServerColumns.tsx";
import type { IMcpServer } from "../interfaces/IMcpServer.ts";
import type { IServersTableProps } from "../interfaces/IServersTableProps.ts";
import { sortServers } from "../services/sortServers.ts";
import { ServersSelectionBar } from "./ServersSelectionBar.tsx";

/**
 * The sortable, selectable table of the example console's servers.
 *
 * @param props See {@link IServersTableProps}.
 * @returns The table in a card, with a bar for the selected servers.
 */
export function ServersTable({ servers, onNavigate }: IServersTableProps): JSX.Element {
  const t = useConsoleText();
  const columns = useServerColumns(onNavigate);
  const [selection, setSelection] = useState<ReadonlySet<string>>(new Set());
  const [sort, setSort] = useState<IDataTableSort | null>(null);
  function handleRowClick(server: IMcpServer): void {
    onNavigate("server", server.id);
  }
  function handleSortChange(next: IDataTableSort | null): void {
    setSort(next);
  }
  function handleSelectedRowIdsChange(ids: ReadonlySet<string>): void {
    setSelection(ids);
  }
  function handleClearSelection(): void {
    setSelection(new Set());
  }
  return (
    <Card>
      {selection.size > 0 && <ServersSelectionBar count={selection.size} onClear={handleClearSelection} />}
      <DataTable
        caption={t("console.serversPage.mcpServers")}
        columns={columns}
        rows={sortServers(servers, sort)}
        getRowId={(server) => server.id}
        onRowClick={handleRowClick}
        getRowLabel={(server) => server.name}
        sort={sort}
        onSortChange={handleSortChange}
        selectedRowIds={selection}
        onSelectedRowIdsChange={handleSelectedRowIdsChange}
      />
    </Card>
  );
}
