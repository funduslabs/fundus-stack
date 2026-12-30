import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { SecretRowName } from "../components/SecretRowName.tsx";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import { useFormatTime } from "./useFormatTime.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The columns of the table of folders and secrets: name, source and last change.
 *
 * @param isPathShown Whether to show where each one is, for search results.
 * @returns The columns.
 */
export function useSecretColumns(isPathShown: boolean): IDataTableColumn<ISecretRow>[] {
  const t = useSecretsText();
  const formatTime = useFormatTime();
  return [
    {
      id: "name",
      skeleton: "icon-with-text",
      header: t.fixed("columnsName"),
      cell: (row) => <SecretRowName row={row} isPathShown={isPathShown} />,
    },
    {
      id: "source",
      skeleton: "badge",
      header: t.fixed("columnsSource"),
      cell: (row) => (
        <Badge tone={row.sourceName === undefined ? "neutral" : "external"}>
          {row.sourceName ?? t.fixed("internal")}
        </Badge>
      ),
    },
    {
      id: "updated",
      header: t.fixed("columnsUpdated"),
      cell: (row) => formatTime(row.updatedAt),
      className: "whitespace-nowrap",
    },
  ];
}
