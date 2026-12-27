import type { JSX, MouseEvent } from "react";
import { DATA_TABLE_ALIGN_CLASSES } from "../constants/DATA_TABLE_ALIGN_CLASSES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableRowProps } from "../interfaces/IDataTableRowProps.ts";
import { cn } from "../services/cn.ts";
import { opensRow } from "../services/opensRow.ts";
import { Checkbox } from "./Checkbox.tsx";
import { TableCell, TableRow } from "./Table.tsx";

/**
 * One row of a `DataTable`, with its checkbox when rows can be selected.
 *
 * @param props See {@link IDataTableRowProps}.
 * @returns The row.
 */
export function DataTableRow<TRow>(props: IDataTableRowProps<TRow>): JSX.Element {
  const { row, columns, selectedRowIds, onRowClick } = props;
  const t = useUiTranslation();
  const id = props.getRowId(row);
  const isSelected = selectedRowIds?.has(id) ?? false;
  function handleClick(event: MouseEvent<HTMLTableRowElement>): void {
    if (opensRow(event)) onRowClick?.(row);
  }
  function handleCheckedChange(): void {
    props.selection.toggleRow(id);
  }
  return (
    <TableRow
      data-state={isSelected ? "selected" : undefined}
      className={cn(onRowClick && "cursor-pointer hover:bg-hover")}
      onClick={onRowClick ? handleClick : undefined}
    >
      {selectedRowIds !== undefined && (
        <TableCell className="w-12 pr-0">
          <Checkbox
            aria-label={t("dataTable.selectRow", { row: props.getRowLabel?.(row) ?? id })}
            checked={isSelected}
            onCheckedChange={handleCheckedChange}
          />
        </TableCell>
      )}
      {columns.map((column) => (
        <TableCell
          key={column.id}
          className={cn(DATA_TABLE_ALIGN_CLASSES[column.align ?? "start"], column.className)}
        >
          {column.cell(row)}
        </TableCell>
      ))}
    </TableRow>
  );
}
