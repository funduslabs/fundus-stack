import { Code, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { AccessName } from "../components/AccessName.tsx";
import { AccessReachBadge } from "../components/AccessReachBadge.tsx";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";
import type { IUseAccessColumnsArgs } from "../interfaces/IUseAccessColumnsArgs.ts";
import { useRemoveAccess } from "./useRemoveAccess.ts";
import { useRemoveColumn } from "./useRemoveColumn.tsx";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of an access table: name, id, reach (teams) and, for whoever
 * may, the remove action.
 *
 * @param args The kind, the subject, the rows and whether the user may remove.
 * @returns The columns.
 */
export function useAccessColumns(args: IUseAccessColumnsArgs): IDataTableColumn<IAccessRow>[] {
  const { kind, subject, canManage } = args;
  const { i18n } = useHost();
  const t = useAccessText();
  const remove = useRemoveColumn(useRemoveAccess(args), (row) => row.name);
  const columns: IDataTableColumn<IAccessRow>[] = [
    { id: "name", header: i18n.t("orgAccess.name"), cell: (row) => <AccessName kind={kind} row={row} /> },
    { id: "id", header: t("id"), cell: (row) => <Code>{row.id}</Code> },
  ];
  const reach: IDataTableColumn<IAccessRow> = {
    id: "reach",
    header: t("grantsReach"),
    cell: (row) => <AccessReachBadge isIncludingSubteams={row.isIncludingSubteams} />,
  };
  return [...columns, ...(subject.type === "teams" ? [reach] : []), ...(canManage ? [remove] : [])];
}
