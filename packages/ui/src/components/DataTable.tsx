import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { type JSX, type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";
import { cn } from "../lib/cn.ts";
import { Checkbox } from "./Checkbox.tsx";
import { Skeleton } from "./Skeleton.tsx";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "./Table.tsx";

export type SortDirection = "asc" | "desc";

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Shows a sort button in the header. Sorting itself is done by the product. */
  sortable?: boolean;
  align?: "start" | "center" | "end";
  /** CSS width, e.g. `"8rem"` or `"30%"`. */
  width?: string;
  className?: string;
}

export interface DataTableLabels {
  selectAll: string;
  selectRow: (rowLabel: string) => string;
  sortBy: (header: string) => string;
}

const defaultLabels: DataTableLabels = {
  selectAll: "Select all rows",
  selectRow: (rowLabel) => `Select ${rowLabel}`,
  sortBy: (header) => `Sort by ${header}`,
};

export interface DataTableProps<Row> {
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  /** Human-readable name of a row, used in the selection checkbox label. Defaults to the row id. */
  getRowLabel?: (row: Row) => string;
  /** Accessible table caption; visually hidden unless `showCaption`. */
  caption: string;
  showCaption?: boolean;
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Enables row checkboxes. Controlled via `selectedRowIds`. */
  selectedRowIds?: ReadonlySet<string>;
  onSelectedRowIdsChange?: (ids: Set<string>) => void;
  /**
   * Opens a row: the whole row is clickable and highlights on hover. Keep a
   * link or button to the same place in a cell for keyboard users.
   */
  onRowClick?: (row: Row) => void;
  loading?: boolean;
  loadingRowCount?: number;
  /** Shown instead of rows when `rows` is empty. */
  emptyState?: ReactNode;
  labels?: Partial<DataTableLabels>;
  className?: string;
}

const alignClasses = { start: "text-start", center: "text-center", end: "text-end" } as const;

/** Clicks on a control inside the row, or that end a text selection, do not open the row. */
function opensRow(event: MouseEvent<HTMLTableRowElement>): boolean {
  if (!(event.target instanceof Element)) return true;
  if (event.target.closest("a, button, input, select, textarea, label")) return false;
  return !window.getSelection()?.toString();
}

function nextSort(current: DataTableSort | null | undefined, columnId: string): DataTableSort | null {
  if (current?.columnId !== columnId) return { columnId, direction: "asc" };
  return current.direction === "asc" ? { columnId, direction: "desc" } : null;
}

export interface DataTableToolbarProps {
  /** Filters and view controls (usually a `DataTableFilter`), on the right. */
  children?: ReactNode;
  /** The search field, always on the left. */
  search?: ReactNode;
  className?: string;
}

/**
 * The bar above a data table, outside its card: search on the left, filters
 * on the right. It sticks to the top of the page and tells the table header,
 * through `--data-table-toolbar-height` on its parent, to stick below it.
 */
export function DataTableToolbar({ children, search, className }: DataTableToolbarProps): JSX.Element {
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
export function DataTable<Row>({
  columns,
  rows,
  getRowId,
  getRowLabel,
  caption,
  showCaption = false,
  sort,
  onSortChange,
  selectedRowIds,
  onSelectedRowIdsChange,
  onRowClick,
  loading = false,
  loadingRowCount = 5,
  emptyState,
  labels: labelOverrides,
  className,
}: DataTableProps<Row>): JSX.Element {
  const labels = { ...defaultLabels, ...labelOverrides };
  const selectable = selectedRowIds !== undefined;
  const rowIds = rows.map(getRowId);
  const selectedCount = rowIds.filter((id) => selectedRowIds?.has(id)).length;
  const allSelected = rows.length > 0 && selectedCount === rows.length;
  const columnCount = columns.length + (selectable ? 1 : 0);

  const toggleAll = () => {
    const next = new Set(selectedRowIds);
    for (const id of rowIds) {
      if (allSelected) next.delete(id);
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
    <Table className={className} aria-busy={loading || undefined}>
      <TableCaption className={cn(!showCaption && "sr-only")}>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {selectable && (
            <TableHead className="w-12 pr-0">
              <Checkbox
                aria-label={labels.selectAll}
                checked={allSelected ? true : selectedCount > 0 ? "indeterminate" : false}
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
                className={cn(alignClasses[column.align ?? "start"])}
              >
                {column.sortable && onSortChange ? (
                  <button
                    type="button"
                    onClick={() => onSortChange(nextSort(sort, column.id))}
                    aria-label={typeof column.header === "string" ? labels.sortBy(column.header) : undefined}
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
        {loading ? (
          Array.from({ length: loadingRowCount }, (_, index) => (
            // oxlint-disable-next-line react/no-array-index-key -- placeholder rows have no identity
            <TableRow key={index}>
              {Array.from({ length: columnCount }, (_cell, cellIndex) => (
                // oxlint-disable-next-line react/no-array-index-key -- placeholder cells have no identity
                <TableCell key={cellIndex}>
                  <Skeleton className={cn("h-4", cellIndex === 0 && selectable ? "w-4" : "w-3/4")} />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columnCount} className="h-auto py-10 text-center text-fg-muted">
              {emptyState ?? "No results"}
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => {
            const id = getRowId(row);
            const selected = selectedRowIds?.has(id) ?? false;
            return (
              <TableRow
                key={id}
                data-state={selected ? "selected" : undefined}
                className={cn(onRowClick && "cursor-pointer hover:bg-hover")}
                onClick={
                  onRowClick
                    ? (event) => {
                        if (opensRow(event)) onRowClick(row);
                      }
                    : undefined
                }
              >
                {selectable && (
                  <TableCell className="w-12 pr-0">
                    <Checkbox
                      aria-label={labels.selectRow(getRowLabel?.(row) ?? id)}
                      checked={selected}
                      onCheckedChange={() => toggleRow(id)}
                    />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn(alignClasses[column.align ?? "start"], column.className)}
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
