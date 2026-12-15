import { type JSX, useLayoutEffect, useRef } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableProps } from "../interfaces/IDataTableProps.ts";
import type { IDataTableToolbarProps } from "../interfaces/IDataTableToolbarProps.ts";
import { cn } from "../services/cn.ts";
import { rowSelection } from "../services/rowSelection.ts";
import { Checkbox } from "./Checkbox.tsx";
import { DataTableBody } from "./DataTableBody.tsx";
import { DataTableColumnHead } from "./DataTableColumnHead.tsx";
import { Table, TableCaption, TableHead, TableHeader, TableRow } from "./Table.tsx";

/**
 * The bar above a data table, outside its card: search on the left, filters
 * on the right. It sticks to the top of the page and tells the table header,
 * through `--data-table-toolbar-height` on its parent, to stick below it.
 *
 * @param props See {@link IDataTableToolbarProps}.
 * @returns The toolbar.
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
 *
 * @param props See {@link IDataTableProps}.
 * @returns The table, with its caption, header and body.
 */
export function DataTable<TRow>(props: IDataTableProps<TRow>): JSX.Element {
  const { columns, rows, sort, onSortChange, selectedRowIds, isLoading = false, className } = props;
  const t = useUiTranslation();
  const isSelectable = selectedRowIds !== undefined;
  const selection = rowSelection(rows.map(props.getRowId), selectedRowIds, props.onSelectedRowIdsChange);
  const { selectedCount, isAllSelected } = selection;
  function handleSelectAllChange(): void {
    selection.toggleAll();
  }
  return (
    <Table className={className} aria-busy={isLoading || undefined}>
      <TableCaption className={cn(!props.isCaptionShown && "sr-only")}>{props.caption}</TableCaption>
      <TableHeader>
        <TableRow>
          {isSelectable && (
            <TableHead className="w-12 pr-0">
              <Checkbox
                aria-label={t("dataTable.selectAll")}
                checked={isAllSelected ? true : selectedCount > 0 ? "indeterminate" : false}
                onCheckedChange={handleSelectAllChange}
                disabled={rows.length === 0}
              />
            </TableHead>
          )}
          {columns.map((column) => (
            <DataTableColumnHead key={column.id} column={column} sort={sort} onSortChange={onSortChange} />
          ))}
        </TableRow>
      </TableHeader>
      <DataTableBody {...props} columnCount={columns.length + (isSelectable ? 1 : 0)} selection={selection} />
    </Table>
  );
}
