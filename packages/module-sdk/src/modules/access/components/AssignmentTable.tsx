import type { JSX } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/components/Table.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IAssignedItem } from "../interfaces/IAssignedItem.ts";
import type { IAssignmentTableProps } from "../interfaces/IAssignmentTableProps.ts";
import { AssignmentRow } from "./AssignmentRow.tsx";

/**
 * What an `AssignmentEditor` lists, one row per item.
 *
 * @param props See {@link IAssignmentTableProps}.
 * @returns The table.
 */
export function AssignmentTable<TItem extends IAssignedItem>({
  title,
  items,
  ...row
}: IAssignmentTableProps<TItem>): JSX.Element {
  const t = useUiTranslation();
  return (
    <Table>
      <TableCaption className="sr-only">{title}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>{t.fixed("assignmentEditor.name")}</TableHead>
          {row.columns.map((column) => (
            <TableHead key={column.id}>{column.header}</TableHead>
          ))}
          {row.canManage && <TableHead className="w-12" aria-hidden="true" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <AssignmentRow key={item.id} item={item} {...row} />
        ))}
      </TableBody>
    </Table>
  );
}
