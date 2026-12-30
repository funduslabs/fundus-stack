import { Code, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { AccessName } from "../components/AccessName.tsx";
import { AccessReachBadge } from "../components/AccessReachBadge.tsx";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";
import type { IUseAccessColumnsArgs } from "../interfaces/IUseAccessColumnsArgs.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of an access table: name, id (permissions, whose id says what they allow) and reach (teams).
 *
 * @param args The kind and the subject.
 * @returns The columns.
 */
export function useAccessColumns({
  kind,
  subject,
}: Pick<IUseAccessColumnsArgs, "kind" | "subject">): IDataTableColumn<IAccessRow>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  const name: IDataTableColumn<IAccessRow> = {
    id: "name",
    skeleton: "text-with-description",
    header: i18n.fixed("orgAccess.name"),
    cell: (row) => <AccessName kind={kind} row={row} />,
  };
  const id: IDataTableColumn<IAccessRow> = {
    id: "id",
    skeleton: "code",
    header: t.fixed("id"),
    cell: (row) => <Code>{row.id}</Code>,
  };
  const reach: IDataTableColumn<IAccessRow> = {
    id: "reach",
    skeleton: "badge",
    header: t.fixed("grantsReach"),
    cell: (row) => <AccessReachBadge isIncludingSubteams={row.isIncludingSubteams} />,
  };
  return [name, ...(kind === "permissions" ? [id] : []), ...(subject.type === "teams" ? [reach] : [])];
}
