import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRemoval } from "../interfaces/IRemoval.ts";
import { RemoveAccessButton } from "../components/RemoveAccessButton.tsx";

/**
 * The last column of an access or assignees table: a button that takes the row back.
 *
 * @param removal The removal the buttons send.
 * @param nameOf The name of a row, for the button's label.
 * @returns The column.
 */
export function useRemoveColumn<TItem>(
  removal: IRemoval<TItem>,
  nameOf: (item: TItem) => string,
): IDataTableColumn<TItem> {
  const { i18n } = useHost();
  return {
    id: "actions",
    header: <span className="sr-only">{i18n.t("orgAccess.actions")}</span>,
    align: "end",
    cell: (item) => <RemoveAccessButton item={item} name={nameOf(item)} removal={removal} />,
  };
}
