import type { ReactNode } from "react";

/** Props of {@link FieldSkeleton}. */
export interface IFieldSkeletonProps {
  /** The label of the field: known before the value is. */
  readonly label: ReactNode;
  /** The help text below the control. */
  readonly description?: ReactNode;
  /** Classes of the placeholder of the control, e.g. the height of a text area. */
  readonly controlClassName?: string;
}
