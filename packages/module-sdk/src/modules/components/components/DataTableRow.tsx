import { type JSX, type MouseEvent, useState } from "react";
import { DATA_TABLE_ALIGN_CLASSES } from "../constants/DATA_TABLE_ALIGN_CLASSES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableRowCheckboxProps } from "../interfaces/IDataTableRowCheckboxProps.ts";
import type { IDataTableRowProps } from "../interfaces/IDataTableRowProps.ts";
import { canOpenRow } from "../services/canOpenRow.ts";
import { cn } from "../services/cn.ts";
import { opensRow } from "../services/opensRow.ts";
import { rowClassesOf } from "../services/rowClassesOf.ts";
import { rowLabelOf } from "../services/rowLabelOf.ts";
import { Checkbox } from "./Checkbox.tsx";
import { RowContextMenu } from "./RowContextMenu.tsx";
import { RowMenu } from "./RowMenu.tsx";
import { TableCell, TableRow } from "./Table.tsx";

/**
 * One row of a `DataTable`, with its checkbox when rows can be selected and
 * its menu when rows have actions; the row stays highlighted while a menu is open.
 *
 * @param props See {@link IDataTableRowProps}.
 * @returns The row.
 */
export function DataTableRow<TRow>(props: IDataTableRowProps<TRow>): JSX.Element {
  const { row, columns, selectedRowIds, onRowClick } = props;
  const id = props.getRowId(row);
  const label = rowLabelOf(props, row);
  const actions = props.getRowActions?.(row) ?? [];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const canOpen = canOpenRow(props, row);
  const isSelected = selectedRowIds?.has(id) ?? false;
  const toggle = (): void => props.selection.toggleRow(id);
  function handleClick(event: MouseEvent<HTMLTableRowElement>): void {
    if (opensRow(event)) onRowClick?.(row);
  }
  return (
    <RowContextMenu actions={actions} onOpenChange={setIsMenuOpen}>
      <TableRow
        aria-current={props.openRowId === id || undefined}
        data-state={isSelected ? "selected" : undefined}
        className={rowClassesOf(props, isMenuOpen)}
        onClick={canOpen ? handleClick : undefined}
      >
        {selectedRowIds !== undefined && (
          <DataTableRowCheckbox label={label} isSelected={isSelected} onToggle={toggle} />
        )}
        {columns.map((column) => (
          <TableCell
            key={column.id}
            className={cn(DATA_TABLE_ALIGN_CLASSES[column.align ?? "start"], column.className)}
          >
            {column.cell(row)}
          </TableCell>
        ))}
        {props.getRowActions !== undefined && (
          <TableCell className="w-12 pl-0 text-end">
            <RowMenu label={label} actions={actions} onOpenChange={setIsMenuOpen} />
          </TableCell>
        )}
      </TableRow>
    </RowContextMenu>
  );
}

/**
 * The cell that selects a row.
 *
 * @param props The row's name, whether it is selected and the toggle.
 * @returns The cell with its checkbox.
 */
function DataTableRowCheckbox({ label, isSelected, onToggle }: IDataTableRowCheckboxProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <TableCell className="w-12 pr-0">
      <Checkbox
        aria-label={t("dataTable.selectRow", { row: label })}
        checked={isSelected}
        onCheckedChange={onToggle}
      />
    </TableCell>
  );
}
