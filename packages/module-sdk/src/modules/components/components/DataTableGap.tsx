import type { JSX } from "react";
import type { IDataTableGapProps } from "../interfaces/IDataTableGapProps.ts";
import { cn } from "../services/cn.ts";
import { TableCell, TableRow } from "./Table.tsx";

/** One rounded end of the frame; its shadow paints the page colour around the corners and over the gap. */
const FRAME_END_CLASSES =
  "pointer-events-none absolute -inset-x-px h-(--table-radius) border-x border-border shadow-[0_0_0_1rem_var(--color-surface)]";

/**
 * A narrow gap between two rows of a `DataTable`. It ends the frame of the
 * table above and starts it again below, so the rows look like two tables
 * under one header, while the columns still line up.
 *
 * @param props See {@link IDataTableGapProps}.
 * @returns The row that draws the gap.
 */
export function DataTableGap({ columnCount }: IDataTableGapProps): JSX.Element {
  return (
    <TableRow aria-hidden="true" className="border-0">
      <TableCell colSpan={columnCount} className="relative h-1 p-0">
        <div
          className={cn(
            FRAME_END_CLASSES,
            "bottom-full rounded-b-(--table-radius) border-b [clip-path:inset(0_0_-0.25rem_0)]",
          )}
        />
        <div
          className={cn(
            FRAME_END_CLASSES,
            "top-full rounded-t-(--table-radius) border-t [clip-path:inset(-0.25rem_0_0_0)]",
          )}
        />
      </TableCell>
    </TableRow>
  );
}
