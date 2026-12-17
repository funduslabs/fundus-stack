import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from "@fundusstack/ui";
import type { JSX } from "react";
import { AssignmentRow } from "./AssignmentRow.tsx";
import type { IAssignmentTableProps } from "../interfaces/IAssignmentTableProps.ts";

/**
 * The roles or permissions a principal holds directly.
 *
 * @param props The items, whether they can be removed, and the texts.
 * @returns The table.
 */
export function AssignmentTable({
  items,
  canManage,
  isBusy,
  labels,
  onRemove,
}: IAssignmentTableProps): JSX.Element {
  return (
    <Table>
      <TableCaption className="sr-only">{labels.title}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{labels.name}</TableHead>
          {canManage && <TableHead className="w-12" aria-hidden="true" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <AssignmentRow
            key={item.id}
            item={item}
            canManage={canManage}
            isBusy={isBusy}
            labels={labels}
            onRemove={onRemove}
          />
        ))}
      </TableBody>
    </Table>
  );
}
