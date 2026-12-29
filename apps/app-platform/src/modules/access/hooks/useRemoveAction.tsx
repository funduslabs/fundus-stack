import type { IDataTableProps } from "@fundusstack/module-sdk/components";
import { X } from "lucide-react";
import type { IRemoval } from "../interfaces/IRemoval.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * The menu of the rows of an access or assignees table: it takes the row
 * back, and waits while any removal is sent.
 *
 * @param removal The removal the menu sends; `undefined` for viewers who may not.
 * @returns The function that lists the actions of a row, or `undefined` without a menu.
 */
export function useRemoveAction<TItem>(
  removal: IRemoval<TItem> | undefined,
): IDataTableProps<TItem>["getRowActions"] {
  const t = useAccessText();
  if (removal === undefined) return undefined;
  return (item) => [
    {
      id: "remove",
      label: t.fixed("grantsRemove"),
      icon: <X aria-hidden="true" />,
      variant: "danger",
      isDisabled: removal.isRemoving,
      onSelect: () => removal.remove(item),
    },
  ];
}
