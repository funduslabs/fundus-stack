import { type ReactNode } from "react";

export interface IDataTableToolbarProps {
  /** Filters and view controls (usually a `DataTableFilter`), on the right. */
  children?: ReactNode;
  /** The search field, always on the left. */
  search?: ReactNode;
  className?: string;
}
