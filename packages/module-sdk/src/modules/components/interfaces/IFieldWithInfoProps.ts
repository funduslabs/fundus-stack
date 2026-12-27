import type { ReactNode } from "react";

/** Props of the part of a `Field` that has the "i" beside it. */
export interface IFieldWithInfoProps {
  /** The `InfoPopover`, if any. */
  readonly info: ReactNode;
  /** Classes of the box around the content. */
  readonly className?: string;
  /** The control or the label. */
  readonly children: ReactNode;
}
