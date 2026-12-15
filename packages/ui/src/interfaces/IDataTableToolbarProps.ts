import { type ReactNode } from "react";

export interface IDataTableToolbarProps {
  /** Filters and view controls (usually a `DataTableFilter`), on the right. */
  readonly children?: ReactNode;
  /** The search field, always on the left. */
  readonly search?: ReactNode;
  readonly className?: string;
}
