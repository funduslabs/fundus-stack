import { type ReactNode } from "react";

/** Props of {@link DataTableToolbar}. */
export interface IDataTableToolbarProps {
  /** Filters and view controls (usually a `DataTableFilter`), on the right. */
  readonly children?: ReactNode;
  /** The search field, always on the left. */
  readonly search?: ReactNode;
  /** Classes of the toolbar. */
  readonly className?: string;
}
