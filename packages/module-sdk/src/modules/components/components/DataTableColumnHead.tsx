import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { JSX } from "react";
import { plainTextOf } from "../../recording/services/plainTextOf.ts";
import { DATA_TABLE_ALIGN_CLASSES } from "../constants/DATA_TABLE_ALIGN_CLASSES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableSortButtonProps } from "../interfaces/IDataTableSortButtonProps.ts";
import type { IDataTableColumnHeadProps } from "../interfaces/IDataTableColumnHeadProps.ts";
import { cn } from "../services/cn.ts";
import { nextSort } from "../services/nextSort.ts";
import { TableHead } from "./Table.tsx";

/** The button in the header of a sortable column, with an arrow for the direction. */
function DataTableSortButton({ header, sorted, onClick }: IDataTableSortButtonProps): JSX.Element {
  const t = useUiTranslation();
  const column = plainTextOf(header);
  const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={column === undefined ? undefined : t("dataTable.sortBy", { column })}
      className={cn(
        "-mx-1.5 inline-flex h-7 items-center gap-1.5 rounded-md px-1.5 hover:bg-hover hover:text-fg focus-ring",
        sorted && "text-fg",
      )}
    >
      {header}
      <SortIcon aria-hidden="true" className={cn("size-3.5", !sorted && "opacity-50")} />
    </button>
  );
}

/** What the header cell of a column shows: its header, as a sort button when the column can be sorted. */
function DataTableColumnLabel<TRow>(props: IDataTableColumnHeadProps<TRow>): JSX.Element {
  const { column, sort, onSortChange } = props;
  function handleClick(): void {
    onSortChange?.(nextSort(sort, column.id));
  }
  if (!column.isSortable || !onSortChange) return <>{column.header}</>;
  const sorted = sort?.columnId === column.id ? sort.direction : undefined;
  return <DataTableSortButton header={column.header} sorted={sorted} onClick={handleClick} />;
}

/**
 * The header cell of a column of a `DataTable`; a sortable column has a button that sorts by it.
 *
 * @param props See {@link IDataTableColumnHeadProps}.
 * @returns The header cell.
 */
export function DataTableColumnHead<TRow>(props: IDataTableColumnHeadProps<TRow>): JSX.Element {
  const { column, sort } = props;
  const sorted = sort?.columnId === column.id ? sort.direction : undefined;
  return (
    <TableHead
      style={column.width ? { width: column.width } : undefined}
      aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
      className={cn(DATA_TABLE_ALIGN_CLASSES[column.align ?? "start"])}
    >
      <DataTableColumnLabel {...props} />
    </TableHead>
  );
}
