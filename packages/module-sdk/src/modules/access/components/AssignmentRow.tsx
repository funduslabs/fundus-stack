import { X } from "lucide-react";
import type { JSX } from "react";
import { IconButton } from "../../components/components/IconButton.tsx";
import { TableCell, TableRow } from "../../components/components/Table.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IAssignedItem } from "../interfaces/IAssignedItem.ts";
import type { IAssignmentRowProps } from "../interfaces/IAssignmentRowProps.ts";

/**
 * One item with its identifier, the further columns and, for whoever may, its remove button.
 *
 * @param props See {@link IAssignmentRowProps}.
 * @returns The row.
 */
export function AssignmentRow<TItem extends IAssignedItem>({
  item,
  columns,
  canManage,
  isBusy,
  onRemove,
}: IAssignmentRowProps<TItem>): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    onRemove(item);
  }
  return (
    <TableRow>
      <TableCell>
        <span className="flex flex-col">
          <span className="font-medium">{item.link ?? item.label}</span>
          {item.code !== undefined && <span className="font-mono text-xs text-fg-muted">{item.code}</span>}
        </span>
      </TableCell>
      {columns.map((column) => (
        <TableCell key={column.id}>{column.cell(item)}</TableCell>
      ))}
      {canManage && (
        <TableCell className="text-end">
          {item.canRemove !== false && (
            <IconButton
              label={t("assignmentEditor.remove", { name: item.label })}
              icon={<X />}
              variant="danger-ghost"
              size="sm"
              disabled={isBusy}
              onClick={handleClick}
            />
          )}
        </TableCell>
      )}
    </TableRow>
  );
}
