import { type JSX, useLayoutEffect, useRef } from "react";
import type { IDataTableToolbarProps } from "../interfaces/IDataTableToolbarProps.ts";
import { cn } from "../services/cn.ts";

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
      className={cn(
        "sticky top-(--page-back-bar-height,0px) z-20 -mt-3 flex flex-wrap items-center gap-2 bg-surface py-3",
        className,
      )}
    >
      {search}
      {children && <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
