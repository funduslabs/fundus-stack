import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { type JSX, type MouseEvent, useLayoutEffect, useRef } from "react";
import { DATA_TABLE_ALIGN_CLASSES } from "../constants/DATA_TABLE_ALIGN_CLASSES.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";
import type { IDataTableSort } from "../interfaces/IDataTableSort.ts";
import type { IDataTableToolbarProps } from "../interfaces/IDataTableToolbarProps.ts";
import { cn } from "../services/cn.ts";
import { Checkbox } from "./Checkbox.tsx";
import { Skeleton } from "./Skeleton.tsx";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./Table.tsx";

/** Clicks on a control inside the row, or that end a text selection, do not open the row. */
function opensRow(event: MouseEvent<HTMLTableRowElement>): boolean {
  if (!(event.target instanceof Element)) return true;
  if (event.target.closest("a, button, input, select, textarea, label")) return false;
  return !window.getSelection()?.toString();
}

function nextSort(current: IDataTableSort | null | undefined, columnId: string): IDataTableSort | null {
  if (current?.columnId !== columnId) return { columnId, direction: "asc" };
  return current.direction === "asc" ? { columnId, direction: "desc" } : null;
}

/**
 * The bar above a data table, outside its card: search on the left, filters
 * on the right. It sticks to the top of the page and tells the table header,
 * through `--data-table-toolbar-height` on its parent, to stick below it.
 */
export function DataTableToolbar({ children, search, className }: IDataTableToolbarProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const toolbar = ref.current;
    const parent = toolbar?.parentElement;
    if (!toolbar || !parent) return;
    const publish = () =>
      parent.style.setProperty("--data-table-toolbar-height", `${toolbar.offsetHeight}px`);
    publish();
    // The bar grows when its controls wrap on narrow screens.
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(publish);
    observer?.observe(toolbar);
    return () => {
      observer?.disconnect();
      parent.style.removeProperty("--data-table-toolbar-height");
    };
  }, []);
  return (
    <div
      ref={ref}
      data-slot="data-table-toolbar"
      className={cn("sticky top-0 z-20 -mt-3 flex flex-wrap items-center gap-2 bg-surface py-3", className)}
    >
      {search}
      {children && <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/**
 * A presentational data table. It renders whatever `rows` it gets: sorting,
 * filtering and pagination happen in the product (usually on the server).
 */
export function DataTable<TRow>({
  columns,
  rows,
  getRowId,
  getRowLabel,
  caption,
  isCaptionShown = false,
  sort,
  onSortChange,
  selectedRowIds,
  onSelectedRowIdsChange,
  onRowClick,
  isLoading = false,
  loadingRowCount = 5,
  emptyState,
  className,
}: IDataTableProps<TRow>): JSX.Element {
  const t = useUiTranslation();
  const isSelectable = selectedRowIds !== undefined;
  const rowIds = rows.map(getRowId);
  const selectedCount = rowIds.filter((id) => selectedRowIds?.has(id)).length;
  const isAllSelected = rows.length > 0 && selectedCount === rows.length;
  const columnCount = columns.length + (isSelectable ? 1 : 0);

  const toggleAll = () => {
    const next = new Set(selectedRowIds);
    for (const id of rowIds) {
      if (isAllSelected) next.delete(id);
      else next.add(id);
    }
    onSelectedRowIdsChange?.(next);
  };

  const toggleRow = (id: string) => {
    const next = new Set(selectedRowIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectedRowIdsChange?.(next);
  };

  return (
    <Table className={className} aria-busy={isLoading || undefined}>
      <TableCaption className={cn(!isCaptionShown && "sr-only")}>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {isSelectable && (
            <TableHead className="w-12 pr-0">
              <Checkbox
                aria-label={t("dataTable.selectAll")}
                checked={isAllSelected ? true : selectedCount > 0 ? "indeterminate" : false}
                onCheckedChange={toggleAll}
                disabled={rows.length === 0}
              />
            </TableHead>
          )}
          {columns.map((column) => {
            const sorted = sort?.columnId === column.id ? sort.direction : undefined;
            const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
            return (
              <TableHead
                key={column.id}
                style={column.width ? { width: column.width } : undefined}
                aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                className={cn(DATA_TABLE_ALIGN_CLASSES[column.align ?? "start"])}
              >
                {column.isSortable && onSortChange ? (
                  <button
                    type="button"
                    onClick={() => onSortChange(nextSort(sort, column.id))}
                    aria-label={
                      typeof column.header === "string"
                        ? t("dataTable.sortBy", { column: column.header })
                        : undefined
                    }
                    className={cn(
                      "-mx-1.5 inline-flex h-7 items-center gap-1.5 rounded-md px-1.5 hover:bg-hover hover:text-fg focus-ring",
                      sorted && "text-fg",
                    )}
                  >
                    {column.header}
                    <SortIcon aria-hidden="true" className={cn("size-3.5", !sorted && "opacity-50")} />
                  </button>
                ) : (
                  column.header
                )}
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          Array.from({ length: loadingRowCount }, (_, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- placeholder rows have no identity
            <TableRow key={index}>
              {Array.from({ length: columnCount }, (_cell, cellIndex) => (
                // oxlint-disable-next-line react/no-array-index-key -- placeholder cells have no identity
                <TableCell key={cellIndex}>
                  <Skeleton className={cn("h-4", cellIndex === 0 && isSelectable ? "w-4" : "w-3/4")} />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columnCount} className="h-auto py-10 text-center text-fg-muted">
              {emptyState ?? t("dataTable.empty")}
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => {
            const id = getRowId(row);
            const isSelected = selectedRowIds?.has(id) ?? false;
            return (
              <TableRow
                key={id}
                data-state={isSelected ? "selected" : undefined}
                className={cn(onRowClick && "cursor-pointer hover:bg-hover")}
                onClick={
                  onRowClick
                    ? (event) => {
                        if (opensRow(event)) onRowClick(row);
                      }
                    : undefined
                }
              >
                {isSelectable && (
                  <TableCell className="w-12 pr-0">
                    <Checkbox
                      aria-label={t("dataTable.selectRow", { row: getRowLabel?.(row) ?? id })}
                      checked={isSelected}
                      onCheckedChange={() => toggleRow(id)}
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
          })
        )}
      </TableBody>
    </Table>
  );
}
