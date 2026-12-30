import type { JSX } from "react";
import { DATA_TABLE_ALIGN_CLASSES } from "../constants/DATA_TABLE_ALIGN_CLASSES.ts";
import type { IDataTableLoadingRowsProps } from "../interfaces/IDataTableLoadingRowsProps.ts";
import { cn } from "../services/cn.ts";
import { Skeleton } from "./Skeleton.tsx";
import { SkeletonValue } from "./SkeletonValue.tsx";
import { TableBody, TableCell, TableRow } from "./Table.tsx";

/**
 * Placeholder rows of a `DataTable` while it loads: every cell has the alignment of its column and the shape of what
 * the column shows.
 *
 * @param props See {@link IDataTableLoadingRowsProps}.
 * @returns The table body.
 */
export function DataTableLoadingRows<TRow>(props: IDataTableLoadingRowsProps<TRow>): JSX.Element {
  const { columns, rowCount, isSelectable, hasActions } = props;
  return (
    <TableBody>
      {Array.from({ length: rowCount }, (_, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- placeholder rows have no identity
        <TableRow key={index}>
          {isSelectable && (
            <TableCell className="w-12 pr-0">
              <Skeleton className="size-4" />
            </TableCell>
          )}
          {columns.map(({ id, align = "start", skeleton = "text", className }, position) => (
            <TableCell key={id} className={cn(DATA_TABLE_ALIGN_CLASSES[align], className)}>
              <SkeletonValue shape={skeleton} index={index + position} />
            </TableCell>
          ))}
          {hasActions && (
            <TableCell className="w-12 pl-0 text-end">
              <Skeleton className="ms-auto me-1.5 h-4 w-5" />
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  );
}
