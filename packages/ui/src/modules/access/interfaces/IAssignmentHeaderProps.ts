import type { ReactNode } from "react";

/** Props of {@link AssignmentHeader}. */
export interface IAssignmentHeaderProps {
  /** The heading. */
  readonly title: string;
  /** The document outline level of the heading. */
  readonly level: 2 | 3;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Buttons next to the heading. */
  readonly actions?: ReactNode;
}
