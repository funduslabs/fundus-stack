import { IconButton, TableCell, TableRow } from "@fundusstack/ui";
import { X } from "lucide-react";
import type { JSX } from "react";
import type { IAssignmentRowProps } from "../interfaces/IAssignmentRowProps.ts";

/**
 * One role or permission with its id and, for whoever may, its remove button.
 *
 * @param props The item, whether it can be removed, and the texts.
 * @returns The row.
 */
export function AssignmentRow({
  item,
  canManage,
  isBusy,
  labels,
  onRemove,
}: IAssignmentRowProps): JSX.Element {
  function handleClick(): void {
    onRemove(item);
  }
  return (
    <TableRow>
      <TableCell>
        <span className="flex flex-col">
          <span className="font-medium">{item.label}</span>
          <span className="font-mono text-xs text-fg-muted">{item.id}</span>
        </span>
      </TableCell>
      {canManage && (
        <TableCell className="text-end">
          <IconButton
            label={labels.getRemoveLabel(item.label)}
            icon={<X />}
            variant="danger-ghost"
            size="sm"
            disabled={isBusy}
            onClick={handleClick}
          />
        </TableCell>
      )}
    </TableRow>
  );
}
