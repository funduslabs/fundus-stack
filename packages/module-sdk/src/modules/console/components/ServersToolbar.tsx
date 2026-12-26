import { ListFilter, Search } from "lucide-react";
import type { ChangeEvent, JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { DataTableToolbar } from "../../components/components/DataTableToolbar.tsx";
import { Input } from "../../components/components/Input.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServersToolbarProps } from "../interfaces/IServersToolbarProps.ts";
import { ServersViewControl } from "./ServersViewControl.tsx";

/**
 * The filters above the example console's list of servers.
 *
 * @param props See {@link IServersToolbarProps}.
 * @returns The toolbar.
 */
export function ServersToolbar({
  query,
  view,
  onQueryChange,
  onViewChange,
}: IServersToolbarProps): JSX.Element {
  const t = useConsoleText();
  function handleQueryChange(event: ChangeEvent<HTMLInputElement>): void {
    onQueryChange(event);
  }
  function handleViewChange(value: string): void {
    onViewChange(value);
  }
  return (
    <DataTableToolbar
      search={
        <Input
          size="sm"
          leading={<Search />}
          placeholder={t("console.serversPage.filterByName")}
          aria-label={t("console.serversPage.filterByName")}
          className="w-56"
          value={query}
          onChange={handleQueryChange}
        />
      }
    >
      <ServersViewControl view={view} onViewChange={handleViewChange} />
      <Button size="sm" variant="ghost">
        <ListFilter /> {t("console.serversPage.display")}
      </Button>
    </DataTableToolbar>
  );
}
