import type { ComponentProps, JSX } from "react";
import type { ITableCellTextProps } from "../interfaces/ITableCellTextProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Table primitives. For column definitions, sorting and selection use `DataTable`.
 *
 * A table draws its own frame (border and rounded corners), so it looks the
 * same on every page; put straight into a `Card`, it uses the card's frame
 * instead. The header sticks to the top of the page while the table
 * scrolls, below a `DataTableToolbar` if there is one, and draws the
 * frame's top edge, so it keeps that edge while stuck. Do not put a table
 * into a box that clips its overflow: clipping stops the header from
 * sticking and from drawing over the frame. On narrow screens the table
 * scrolls sideways instead, and the header does not stick.
 *
 * @param props The props of a `<table>`, passed on.
 * @returns The table, in a box that scrolls sideways on narrow screens.
 */
export function Table({ className, ...props }: ComponentProps<"table">): JSX.Element {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full overflow-x-auto md:overflow-x-visible",
        // Its own frame, with the corners of an input, or none inside a card, whose frame it then uses.
        "rounded-md border border-border bg-surface [--table-radius:var(--radius-md)]",
        "in-data-[slot=card]:rounded-none in-data-[slot=card]:border-0 in-data-[slot=card]:bg-transparent in-data-[slot=card]:[--table-radius:calc(var(--radius-xl)-1px)]",
        // Rounds the bottom corners; leaves the header room to draw over the frame's border.
        "[clip-path:inset(-1px_-1px_0_-1px_round_0_0_var(--table-radius)_var(--table-radius))]",
      )}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse text-base", className)}
        {...props}
      />
    </div>
  );
}

/**
 * The header rows of a `Table`; it sticks to the top of the page and draws the frame's top edge.
 *
 * @param props The props of a `<thead>`, passed on.
 * @returns The header.
 */
export function TableHeader({ className, ...props }: ComponentProps<"thead">): JSX.Element {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        // 1px lower than the toolbar's edge: the top border drawn below sits 1px above the header.
        // On narrow screens the box scrolls, not the page, so the toolbar is not above the header there.
        "sticky top-px z-10 md:top-[calc(var(--page-back-bar-height,0px)+var(--data-table-toolbar-height,0px)+1px)]",
        // The card's top edge, on the card's border: background, border and rounded corners.
        "before:absolute before:-inset-x-px before:-top-px before:bottom-0 before:-z-10 before:rounded-t-md in-data-[slot=card]:before:rounded-t-xl before:border before:border-b-0 before:border-border before:bg-[color-mix(in_oklab,var(--color-surface-sunken)_70%,var(--color-surface))]",
        // Behind it, the page colour hides rows scrolling past the rounded corners.
        "after:absolute after:-inset-x-px after:-top-px after:-z-20 after:h-(--radius-xl) after:bg-surface",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The rows of a `Table`.
 *
 * @param props The props of a `<tbody>`, passed on.
 * @returns The body.
 */
export function TableBody({ className, ...props }: ComponentProps<"tbody">): JSX.Element {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

/**
 * The rows at the bottom of a `Table`, e.g. totals.
 *
 * @param props The props of a `<tfoot>`, passed on.
 * @returns The footer.
 */
export function TableFooter({ className, ...props }: ComponentProps<"tfoot">): JSX.Element {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-border bg-surface-sunken/60 font-medium", className)}
      {...props}
    />
  );
}

/**
 * One row of a `Table`, highlighted while `data-state="selected"`.
 *
 * @param props The props of a `<tr>`, passed on.
 * @returns The row.
 */
export function TableRow({ className, ...props }: ComponentProps<"tr">): JSX.Element {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border-subtle transition-colors data-[state=selected]:bg-accent-subtle",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A header cell of a `Table`.
 *
 * @param props The props of a `<th>`, passed on.
 * @returns The cell.
 */
export function TableHead({ className, ...props }: ComponentProps<"th">): JSX.Element {
  return (
    <th
      data-slot="table-head"
      className={cn(
        // The background comes from `TableHeader`; the inset shadow is the rule below the header.
        "h-10 px-3 text-start align-middle text-xs font-medium whitespace-nowrap text-fg-muted shadow-[inset_0_-1px_0_var(--color-border)] first:pl-5 last:pr-5",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A cell of a `Table`. A row with one line of text is 48 px high; a cell with
 * more keeps space above and below.
 *
 * @param props The props of a `<td>`, passed on.
 * @returns The cell.
 */
export function TableCell({ className, ...props }: ComponentProps<"td">): JSX.Element {
  return (
    <td
      data-slot="table-cell"
      className={cn("h-12 px-3 py-2 align-middle first:pl-5 last:pr-5", className)}
      {...props}
    />
  );
}

/**
 * The caption of a `Table`, its accessible name.
 *
 * @param props The props of a `<caption>`, passed on.
 * @returns The caption.
 */
export function TableCaption({ className, ...props }: ComponentProps<"caption">): JSX.Element {
  return (
    <caption data-slot="table-caption" className={cn("mt-3 text-sm text-fg-muted", className)} {...props} />
  );
}

/**
 * A cell's main text with a quieter line below, e.g. a name and its email address.
 *
 * @param props See {@link ITableCellTextProps}.
 * @returns Both lines.
 */
export function TableCellText({
  title,
  description,
  shouldTruncate = false,
  className,
}: ITableCellTextProps): JSX.Element {
  return (
    <div data-slot="table-cell-text" className={cn("flex min-w-0 flex-col items-start gap-0.5", className)}>
      <span className={cn("max-w-full leading-tight font-medium", shouldTruncate && "truncate")}>
        {title}
      </span>
      {description !== undefined && description !== null && description !== "" && (
        <span className={cn("max-w-full text-sm leading-tight text-fg-muted", shouldTruncate && "truncate")}>
          {description}
        </span>
      )}
    </div>
  );
}
